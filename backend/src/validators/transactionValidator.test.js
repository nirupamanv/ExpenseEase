import test from "node:test";
import assert from "node:assert/strict";
import {
  escapeRegex,
  minorUnitsToRupees,
  rupeesToMinorUnits,
  validateTransaction
} from "./transactionValidator.js";

const validExpense = {
  type: "expense",
  amount: "12.34",
  category: "Food",
  description: "Lunch",
  date: "2026-12-26"
};

test("currency conversion preserves paise and rejects invalid precision", () => {
  assert.equal(rupeesToMinorUnits("12.34"), 1234);
  assert.equal(minorUnitsToRupees(1234), 12.34);
  assert.equal(rupeesToMinorUnits("0.001"), null);
  assert.equal(rupeesToMinorUnits(1.234), null);
  assert.equal(rupeesToMinorUnits(1.2), 120);
  assert.equal(rupeesToMinorUnits("-1"), null);
});

test("transaction validation requires a type-matching category and valid date", () => {
  assert.equal(validateTransaction(validExpense), null);
  assert.match(validateTransaction({ ...validExpense, category: "Salary" }), /valid category/);
  assert.match(validateTransaction({ ...validExpense, date: "not-a-date" }), /valid transaction date/);
  assert.match(validateTransaction({ ...validExpense, date: "2026-02-31" }), /valid transaction date/);
  assert.match(validateTransaction({ ...validExpense, date: "2026-02-31T12:00:00.000Z" }), /valid transaction date/);
  assert.equal(validateTransaction({ ...validExpense, date: "2026-12-26T12:00:00.000Z" }), null);
});

test("search text is escaped before being used as a regular expression", () => {
  assert.equal(escapeRegex("food.*"), "food\\.\\*");
});
