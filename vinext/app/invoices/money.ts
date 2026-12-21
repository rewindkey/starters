// Pure helpers, so a test can run them with no server. Money is a whole number of minor units
// (cents): never a float, so nothing is ever rounded.

export interface LineInput {
  readonly quantity: number;
  readonly unitPrice: number;
}

/** What an invoice comes to: the sum of its lines. */
export function totalOf(lines: readonly LineInput[]): number {
  return lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
}

/** The status after a payment: paid in full, otherwise whatever it was. */
export function statusAfter(total: number, paid: number, before: string): string {
  return paid >= total ? "paid" : before;
}

/** 123456 in EUR is "EUR 1,234.56". Used by the pages; the server only ever stores minor units. */
export function formatMoney(minor: number | bigint, currency: string): string {
  const sign = minor < 0 ? "-" : "";
  const absolute = minor < 0 ? -BigInt(minor) : BigInt(minor);
  const whole = absolute / 100n;
  const cents = String(absolute % 100n).padStart(2, "0");
  return `${sign}${currency} ${whole.toLocaleString("en-US")}.${cents}`;
}

/** "12.50" is 1250. Returns null for anything that is not an amount with at most two decimals. */
export function parseMinor(text: string): number | null {
  const match = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (match === null) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

/** Week starts Monday at midnight UTC. The Unix epoch was a Thursday. */
export function utcWeek(millis: bigint): bigint {
  const day = 86_400_000n;
  return (millis + 3n * day) / (7n * day);
}
