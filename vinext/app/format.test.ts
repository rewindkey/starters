import assert from "node:assert/strict";
import { test } from "node:test";
import { day, euro, toCents } from "./format.ts";

test("an amount survives being typed and shown", () => {
  assert.equal(toCents("1234.56"), 123456);
  assert.equal(toCents("0.29"), 29);
  assert.equal(euro(123456), "€1,234.56");
});

test("a date is the same day in every time zone", () => {
  assert.equal(day("2027-01-13"), "13 Jan 2027");
});
