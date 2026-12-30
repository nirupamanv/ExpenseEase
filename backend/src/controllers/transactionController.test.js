import test from "node:test";
import assert from "node:assert/strict";
import Transaction from "../models/Transaction.js";
import { listTransactions } from "./transactionController.js";

test("date-only end filter includes the selected full day and rejects reversed ranges", async () => {
  const originalFind = Transaction.find;
  let filter;
  Transaction.find = (query) => {
    filter = query;
    return { sort: async () => [] };
  };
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
    const res = makeResponse();
    await listTransactions({
      userId: "507f1f77bcf86cd799439011",
      query: { from: "2026-12-01", to: "2026-12-31" }
    }, res, (error) => { throw error; });
    assert.equal(res.statusCode, 200);
    assert.equal(filter.date.$gte.toISOString(), "2026-12-01T00:00:00.000Z");
    assert.equal(filter.date.$lt.toISOString(), "2027-01-01T00:00:00.000Z");

    const reversed = makeResponse();
    await listTransactions({
      userId: "507f1f77bcf86cd799439011",
      query: { from: "2026-12-31", to: "2026-12-01" }
    }, reversed, (error) => {
      assert.match(error.message, /on or before/);
    });
    assert.equal(reversed.statusCode, 400);
  } finally {
    Transaction.find = originalFind;
  }
});

test("timestamp end filters preserve their precise inclusive upper bound", async () => {
  const originalFind = Transaction.find;
  let filter;
  Transaction.find = (query) => {
    filter = query;
    return { sort: async () => [] };
  };
  try {
    const res = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.body = body;
        return this;
      }
    };
    const end = "2026-12-31T12:30:00.000Z";
    await listTransactions({
      userId: "507f1f77bcf86cd799439011",
      query: { to: end }
    }, res, (error) => { throw error; });
    assert.equal(filter.date.$lte.toISOString(), end);
    assert.equal(filter.date.$lt, undefined);
  } finally {
    Transaction.find = originalFind;
  }
});
