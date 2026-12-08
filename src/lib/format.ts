// Formatted by hand (not Intl currency) so server and browser output always match.
const grouping = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatPrice(amount: number) {
  return `Rs. ${grouping.format(amount)}`;
}

export function discountPercent(price: number, compareAt?: number) {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export const FREE_SHIPPING_THRESHOLD = 10000;
export const SHIPPING_FEE = 250;
