/** 123456 as €1,234.56. Amounts are whole cents everywhere else. */
export const euro = (cents: number) =>
  (cents / 100).toLocaleString("en-US", { style: "currency", currency: "EUR" });

/** What somebody typed, "12.50", as 1250. */
export const toCents = (typed: string) => Math.round(Number(typed) * 100);

/** "2027-01-13" as 13 Jan 2027. */
export const day = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  });
