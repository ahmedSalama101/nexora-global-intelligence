CREATE TABLE IF NOT EXISTS tracked_assets(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),canonical_name text NOT NULL,ticker text NOT NULL,chain text NOT NULL,contract_address text,native_asset_id text,identity_source_url text NOT NULL,identity_status text NOT NULL DEFAULT 'UNVERIFIED' CHECK(identity_status IN ('UNVERIFIED','VERIFIED','AMBIGUOUS')),market_provider text NOT NULL CHECK(market_provider IN ('binance_spot','defillama_price')),market_instrument text,created_at timestamptz NOT NULL DEFAULT now(),CHECK(contract_address IS NOT NULL OR native_asset_id IS NOT NULL));
CREATE INDEX IF NOT EXISTS tracked_assets_ticker_idx ON tracked_assets(upper(ticker));
CREATE INDEX IF NOT EXISTS tracked_assets_identity_idx ON tracked_assets(chain,contract_address);
CREATE TABLE IF NOT EXISTS observations(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),asset_id uuid NOT NULL REFERENCES tracked_assets(id),previous_observation_id uuid REFERENCES observations(id),provider_key text NOT NULL,metrics jsonb NOT NULL,observed_at timestamptz NOT NULL,retrieved_at timestamptz NOT NULL DEFAULT now(),source_url text NOT NULL,source_tier text NOT NULL CHECK(source_tier IN ('T1','T2','T3','T4','T5')),freshness text NOT NULL CHECK(freshness IN ('LIVE','SAME_DAY','WEEK','STALE','EXPIRED')),label text NOT NULL CHECK(label IN ('Fact','Estimate','Interpretation','Rumor','Unknown')),raw_payload jsonb);
CREATE INDEX IF NOT EXISTS observations_asset_time_idx ON observations(asset_id,retrieved_at DESC);
CREATE TABLE IF NOT EXISTS thesis_versions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),asset_id uuid NOT NULL REFERENCES tracked_assets(id),version integer NOT NULL,thesis jsonb NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),UNIQUE(asset_id,version));
CREATE TABLE IF NOT EXISTS integrations(provider_key text PRIMARY KEY,enabled boolean NOT NULL DEFAULT true,config jsonb NOT NULL DEFAULT '{}'::jsonb,updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS ingestion_runs(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),asset_id uuid REFERENCES tracked_assets(id),provider_key text NOT NULL,status text NOT NULL CHECK(status IN ('RUNNING','SUCCEEDED','FAILED','DEGRADED')),error_code text,started_at timestamptz NOT NULL DEFAULT now(),completed_at timestamptz,observation_id uuid REFERENCES observations(id));
INSERT INTO integrations(provider_key,enabled) VALUES('binance_spot',true),('defillama_price',true) ON CONFLICT(provider_key) DO NOTHING();
CREATE OR REPLACE FUNCTION nexora_reject_history_mutation() RETURNS trigger AS $$ BEGIN RAISE EXCEPTION 'NEXORA_HISTORY_IS_APPEND_ONLY'; END; $$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS observations_append_only ON observations;
CREATE TRIGGER observations_append_only BEFORE UPDATE OR DELETE ON observations FOR EACH ROW EXECUTE FUNCTION nexora_reject_history_mutation();
DROP TRIGGER IF EXISTS thesis_versions_append_only ON thesis_versions;
CREATE TRIGGER thesis_versions_append_only BEFORE UPDATE OR DELETE ON thesis_versions FOR EACH ROW EXECUTE FUNCTION nexora_reject_history_mutation();
CREATE TABLE IF NOT EXISTS asset_identity_reviews(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),asset_id uuid NOT NULL REFERENCES tracked_assets(id),evidence_url text NOT NULL,review_note text NOT NULL,decision text NOT NULL CHECK(decision IN ('VERIFIED','AMBIGUOUS','REJECTED')),reviewed_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS identity_reviews_asset_time_idx ON asset_identity_reviews(asset_id,reviewed_at DESC);
DROP TRIGGER IF EXISTS identity_reviews_append_only ON asset_identity_reviews;
CREATE TRIGGER identity_reviews_append_only BEFORE UPDATE OR DELETE ON asset_identity_reviews FOR EACH ROW EXECUTE FUNCTION nexora_reject_history_mutation();

CREATE UNIQUE INDEX IF NOT EXISTS tracked_assets_contract_identity_unique ON tracked_assets(chain,lower(contract_address)) WHERE contract_address IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS tracked_assets_native_identity_unique ON tracked_assets(chain,native_asset_id) WHERE native_asset_id IS NOT NULL;

-- Supabase Data API hardening: no anon/authenticated policies are created.
-- The server-side PostgreSQL connection uses the postgres role; browser access remains denied.
ALTER TABLE tracked_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE thesis_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingestion_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE asset_identity_reviews ENABLE ROW LEVEL SECURITY;
