import test from "node:test";
import assert from "node:assert/strict";
import Budget from "../models/Budget.js";
import Transaction from "../models/Transaction.js";
import { createBudget, listBudgets } from "./budgetController.js";

test("budget requires a positive amount and monthly listing reports actual expense totals", async () => {
  const originalSave = Budget.prototype.save;
  const originalFind = Budget.find;
  const originalAggregate = Transaction.aggregate;
  const saved = [];
  Budget.prototype.save = async function save() {
    this.id = "507f1f77bcf86cd799439011";
    saved.push(this);
    return this;
  };
  Budget.find = () => Promise.resolve(saved);
  Transaction.aggregate = async () => [{ _id: null, totalMinor: 8500 }];
  const makeResponse = () => ({
    statusCode: 0,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  });

  try {
    const invalid = makeResponse();
    await createBudget({ userId: "507f1f77bcf86cd799439012", body: { month: 12, year: 2026, amount: 0 } }, invalid, (error) => {
      assert.match(error.message, /valid month/);
    });
    assert.equal(invalid.statusCode, 400);

    const createResponse = makeResponse();
    await createBudget({
      userId: "507f1f77bcf86cd799439012",
      body: { month: 12, year: 2026, amount: "75.00" }
    }, createResponse, (error) => { throw error; });
    assert.equal(createResponse.statusCode, 201);
    assert.equal(createResponse.body.budget.remaining, -10);
    assert.equal(createResponse.body.budget.exceeded, true);

    const listResponse = makeResponse();
    await listBudgets({
      userId: "507f1f77bcf86cd799439012",
      query: { month: "12", year: "2026" }
    }, listResponse, (error) => { throw error; });
    assert.equal(listResponse.body.budgets[0].spent, 85);
    assert.equal(listResponse.body.budgets[0].remaining, -10);
  } finally {
    Budget.prototype.save = originalSave;
    Budget.find = originalFind;
    Transaction.aggregate = originalAggregate;
  }
});
