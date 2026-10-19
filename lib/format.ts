const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY ?? "BDT";

const moneyFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatMoney(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "—";

  return `${CURRENCY} ${moneyFormatter.format(value)}`;
}

export function profitOf(
  cost: number | null | undefined,
  sellingPrice: number | null | undefined,
): number | null {
  if (cost == null || sellingPrice == null) return null;

  return sellingPrice - cost;
}

export function marginOf(
  cost: number | null | undefined,
  sellingPrice: number | null | undefined,
): number | null {
  if (cost == null || sellingPrice == null) return null;
  if (cost <= 0) return 0;

  return ((sellingPrice - cost) / cost) * 100;
}

export function formatPercent(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "—";

  return `${value.toFixed(1)}%`;
}
