import { test } from "node:test";
import assert from "node:assert/strict";
import { formatMoney, parseMinor, statusAfter, totalOf, utcWeek } from "./money.ts";

test("an invoice totals its lines in minor units", () => {
  assert.equal(totalOf([{ quantity: 2, unitPrice: 1250 }, { quantity: 1, unitPrice: 99 }]), 2599);
});

test("paying the rest closes an invoice and a part does not", () => {
  assert.equal(statusAfter(1000, 1000, "open"), "paid");
  assert.equal(statusAfter(1000, 400, "overdue"), "overdue");
});

test("amounts are written and read without floats", () => {
  assert.equal(formatMoney(123456, "EUR"), "EUR 1,234.56");
  assert.equal(formatMoney(5, "EUR"), "EUR 0.05");
  assert.equal(parseMinor("12.5"), 1250);
  assert.equal(parseMinor("0.07"), 7);
  assert.equal(parseMinor("1.234"), null);
  assert.equal(parseMinor("-3"), null);
});

test("weekly payments switch at midnight on Monday UTC", () => {
  const monday = BigInt(Date.parse("2026-12-21T00:00:00Z"));
  assert.equal(utcWeek(monday - 1n) + 1n, utcWeek(monday));
  assert.equal(utcWeek(monday), utcWeek(monday + 6n * 86_400_000n));
  assert.equal(formatMoney(9007199254740993n, "EUR"), "EUR 90,071,992,547,409.93");
});
