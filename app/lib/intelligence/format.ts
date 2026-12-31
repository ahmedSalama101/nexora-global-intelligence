export function formatMarketMoney(value: number | null, currency: string): string {
  if (value === null || !Number.isFinite(value)) return "Not reported";

  const normalizedCurrency = currency.trim().toUpperCase();
  const maximumFractionDigits = value < 1 ? 8 : value < 100 ? 4 : 2;

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: normalizedCurrency,
      maximumFractionDigits,
    }).format(value);
  } catch {
    const amount = new Intl.NumberFormat("en-US", {
      maximumFractionDigits,
      minimumFractionDigits: 0,
    }).format(value);
    return normalizedCurrency ? `${amount} ${normalizedCurrency}` : amount;
  }
}
