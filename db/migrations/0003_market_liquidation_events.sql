-- Shared public market liquidation observations (not user positions or account data).
-- Apply after 0002_workspace_source_integrations.sql.
-- Binance's all-market stream is a largest-order snapshot per symbol/second;
-- Bybit and OKX feeds have different coverage and size units. Preserve provenance.

CREATE TABLE market_liquidation_events (
  id bigserial PRIMARY KEY,
  source_id text NOT NULL CHECK (source_id IN ('binance-derivatives','bybit-derivatives','okx-derivatives')),
  event_key char(64) NOT NULL CHECK (event_key ~ '^[0-9a-f]{64}$'),
  symbol text NOT NULL CHECK (symbol ~ '^[A-Z0-9]{2,15}$'),
  instrument text NOT NULL,
  liquidation_side text NOT NULL CHECK (liquidation_side IN ('LONG','SHORT','UNKNOWN')),
  order_side text NOT NULL,
  quantity numeric(38,18) NOT NULL CHECK (quantity > 0),
  quantity_unit text NOT NULL CHECK (quantity_unit IN ('BASE_ASSET','CONTRACTS','PROVIDER_SIZE')),
  price numeric(38,18) NOT NULL CHECK (price > 0),
  price_type text NOT NULL CHECK (price_type IN ('AVERAGE_EXECUTION_PRICE','BANKRUPTCY_PRICE')),
  notional_usd numeric(38,18) CHECK (notional_usd IS NULL OR notional_usd > 0),
  event_at timestamptz NOT NULL,
  source_url text NOT NULL,
  raw_payload jsonb NOT NULL,
  observed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source_id, event_key)
);

CREATE INDEX market_liquidation_symbol_event_idx
  ON market_liquidation_events (symbol, event_at DESC);
CREATE INDEX market_liquidation_source_event_idx
  ON market_liquidation_events (source_id, event_at DESC);

COMMENT ON TABLE market_liquidation_events IS
  'Public exchange liquidation feed observations. Values are provider-specific snapshots, not total market liquidations; raw provider units and provenance are preserved.';
COMMENT ON COLUMN market_liquidation_events.notional_usd IS
  'Only populated when quantity is explicitly a base-asset quantity and can be multiplied by its provider price. Never infer USD notional from contract counts or unspecified provider sizes.';


CREATE TABLE market_liquidation_collector_status (
  source_id text PRIMARY KEY CHECK (source_id IN ('binance-derivatives','bybit-derivatives','okx-derivatives')),
  state text NOT NULL CHECK (state IN ('CONNECTED','DISCONNECTED','ERROR')),
  last_connected_at timestamptz,
  last_message_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  detail text
);

COMMENT ON TABLE market_liquidation_collector_status IS
  'Operational status for the separate public liquidation collector. Absence of a row means collector state has not been reported.';
