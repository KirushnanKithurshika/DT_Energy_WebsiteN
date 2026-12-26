const numbers = new Intl.NumberFormat("en-LK", { maximumFractionDigits: 0 });

/** 4400 becomes 4,400. All three languages write numbers this way in Sri Lanka. */
export function formatNumber(value: number): string {
  return numbers.format(value);
}

/** 1234.5 becomes 1,234.5, also while someone is typing it. */
export function formatTyped(value: string): string {
  return value.replace(/^\d+/, (whole) => formatNumber(Number(whole)));
}

const quantities = new Intl.NumberFormat("en-LK", { maximumFractionDigits: 2 });

/** 63.5 stays 63.5, and 9000 becomes 9,000. */
export function formatQuantity(value: number): string {
  return quantities.format(value);
}

const exactRupees = new Intl.NumberFormat("en-LK", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 1887.2 becomes 1,887.20. */
export function formatRupees(amount: number): string {
  return exactRupees.format(amount);
}
