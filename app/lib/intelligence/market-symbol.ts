export interface AssetTickerValidation {
  symbol: string | null;
  error: string | null;
}

/**
 * Market adapters accept a base-asset ticker, not an exchange pair.
 * Keeping this normalization shared prevents malformed pairs such as BTCUSDTUSDT.
 */
export function normalizeAssetTicker(input: string): AssetTickerValidation {
  const symbol = input.trim().toUpperCase();
  if (!/^[A-Z0-9]{2,15}$/.test(symbol)) {
    return { symbol: null, error: "Enter a valid asset ticker using 2–15 letters or numbers." };
  }
  if (symbol.length >= 5 && /(?:USDT|USDC|USD)$/.test(symbol)) {
    return {
      symbol: null,
      error: "Enter the base asset ticker only (for example BTC), not a trading pair such as BTCUSDT."
    };
  }
  return { symbol, error: null };
}
