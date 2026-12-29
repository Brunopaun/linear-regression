export function formatNum(n: number, decimals = 3): string {
  if (!Number.isFinite(n)) return "∞";
  if (Math.abs(n) >= 1e5) return n.toExponential(2);
  return n.toFixed(decimals);
}
