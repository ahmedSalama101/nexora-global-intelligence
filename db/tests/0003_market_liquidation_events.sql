-- Smoke test for shared public liquidation observations.
-- Run after migration 0003_market_liquidation_events.sql.

INSERT INTO market_liquidation_events
  (source_id,event_key,symbol,instrument,liquidation_side,order_side,quantity,quantity_unit,price,price_type,notional_usd,event_at,source_url,raw_payload)
VALUES
  ('binance-derivatives', repeat('a',64), 'BTC', 'BTCUSDT', 'LONG', 'SELL', 1.5, 'BASE_ASSET', 99000, 'AVERAGE_EXECUTION_PRICE', 148500,
   now(), 'https://developers.binance.com/', '{"test":true}'::jsonb);

INSERT INTO market_liquidation_events
  (source_id,event_key,symbol,instrument,liquidation_side,order_side,quantity,quantity_unit,price,price_type,notional_usd,event_at,source_url,raw_payload)
VALUES
  ('binance-derivatives', repeat('a',64), 'BTC', 'BTCUSDT', 'LONG', 'SELL', 1.5, 'BASE_ASSET', 99000, 'AVERAGE_EXECUTION_PRICE', 148500,
   now(), 'https://developers.binance.com/', '{"test":true}'::jsonb)
ON CONFLICT (source_id,event_key) DO NOTHING;

DO $$
DECLARE event_count integer;
BEGIN
  SELECT count(*) INTO event_count FROM market_liquidation_events
  WHERE source_id = 'binance-derivatives' AND event_key = repeat('a',64);
  IF event_count <> 1 THEN RAISE EXCEPTION 'Expected exactly one deduplicated event, found %', event_count; END IF;
END;
$$;

DELETE FROM market_liquidation_events
WHERE source_id = 'binance-derivatives' AND event_key = repeat('a',64);

INSERT INTO market_liquidation_collector_status (source_id,state,last_connected_at,last_message_at,detail)
VALUES ('bybit-derivatives','CONNECTED',now(),now(),NULL);

DO $$
DECLARE collector_count integer;
BEGIN
  SELECT count(*) INTO collector_count FROM market_liquidation_collector_status
  WHERE source_id='bybit-derivatives' AND state='CONNECTED';
  IF collector_count <> 1 THEN RAISE EXCEPTION 'Expected connected collector heartbeat'; END IF;
END;
$$;

DELETE FROM market_liquidation_collector_status WHERE source_id='bybit-derivatives';
