// Accept Finnish or English decimal marks and space-grouped thousands.
// Keep this function self-contained: the server embeds it in its two forms.
export function parseEuros(raw, limit = 1e12) {
  const value = String(raw ?? "").trim();
  if (!/^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[.,]\d{1,2})?$/.test(value)) return null;
  const amount = Number(value.replace(/\s/g, "").replace(",", "."));
  return amount > 0 && amount <= limit ? amount : null;
}

export function divideEuros(amount, price) {
  const cents = Math.round(amount * 100);
  const unit = Math.round(price * 100);
  return { count: Math.floor(cents / unit), remainder: (cents % unit) / 100 };
}

export function perPerson(amount, locale) {
  if (amount > 0 && amount < 0.01) return "< " + (0.01).toLocaleString(locale) + " €";
  return amount.toLocaleString(locale, { maximumFractionDigits: 2 }) + " €";
}
