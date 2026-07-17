export function formatMinorMoney(input: {
  amountMinor: string;
  currency: string;
}) {
  if (!/^-?\d+$/.test(input.amountMinor)) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: input.currency,
      maximumFractionDigits: 2,
    }).format(0);
  }

  const negative = input.amountMinor.startsWith("-");
  const digits = negative ? input.amountMinor.slice(1) : input.amountMinor;
  const major = digits.length > 2 ? digits.slice(0, -2) : "0";
  const minor = digits.length > 2 ? digits.slice(-2) : digits.padStart(2, "0");
  const displayNumber = Number(`${negative ? "-" : ""}${major}.${minor}`);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: input.currency,
    maximumFractionDigits: 2,
  }).format(displayNumber);
}
