import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

test("dashboard summary and analytics source their queries from the authenticated user", async () => {
  const originalAggregate = (await import("../models/Transaction.js")).default.aggregate;
  const originalFind = (await import("../models/Transaction.js")).default.find;
  const Transaction = (await import("../models/Transaction.js")).default;
  const aggregates = [];
  let recentFilter;
  Transaction.aggregate = async (pipeline) => {
    aggregates.push(pipeline);
    if (aggregates.length === 1) {
      return [
        { _id: "income", totalMinor: 125000 },
        { _id: "expense", totalMinor: 37500 }
      ];
    }
    return [{ _id: null, totalMinor: 5000 }];
  };
  Transaction.find = (filter) => {
    recentFilter = filter;
    return {
      sort: () => ({
        limit: async () => [{
          id: "transaction-1",
          type: "expense",
          amountMinor: 2500,
          category: "Food",
          description: "Lunch",
          date: new Date("2026-12-26T00:00:00.000Z")
        }]
      })
    };
  };

  try {
    const { getSummary, getAnalytics } = await import("./dashboardController.js");
    const authenticatedUserId = "507f1f77bcf86cd799439011";
    const expectedUserId = new mongoose.Types.ObjectId(authenticatedUserId);
    const response = {
      statusCode: 0,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.body = body;
        return this;
      }
    };
    await getSummary({ userId: authenticatedUserId }, response, (error) => { throw error; });
    assert.deepEqual(response.body.totals, {
      income: 1250,
      expenses: 375,
      balance: 875,
      currentMonthSpending: 50
    });
    for (const index of [0, 1]) {
      assert.ok(aggregates[index][0].$match.userId instanceof mongoose.Types.ObjectId);
      assert.ok(aggregates[index][0].$match.userId.equals(expectedUserId));
    }
    assert.ok(recentFilter.userId.equals(expectedUserId));
    assert.equal(aggregates[1][0].$match.type, "expense");
    assert.ok(aggregates[1][0].$match.date.$gte instanceof Date);
    assert.ok(aggregates[1][0].$match.date.$lt instanceof Date);
    assert.ok(aggregates[1][0].$match.date.$gte < aggregates[1][0].$match.date.$lt);

    Transaction.aggregate = async (pipeline) => {
      aggregates.push(pipeline);
      if (pipeline[0].$match.type === "expense") {
        return [{ _id: "Food", totalMinor: 10000 }];
      }
      return [
        { _id: { year: 2026, month: 12, type: "income" }, totalMinor: 25000 },
        { _id: { year: 2026, month: 12, type: "expense" }, totalMinor: 7500 }
      ];
    };
    await getAnalytics({ userId: authenticatedUserId }, response, (error) => { throw error; });
    assert.equal(response.body.monthly.length, 6);
    assert.equal(response.body.monthly.at(-1).income, 250);
    assert.equal(response.body.monthly.at(-1).expenses, 75);
    assert.deepEqual(response.body.categories, [{ category: "Food", amount: 100 }]);
    for (const index of [2, 3]) {
      assert.ok(aggregates[index][0].$match.userId instanceof mongoose.Types.ObjectId);
      assert.ok(aggregates[index][0].$match.userId.equals(expectedUserId));
    }
    assert.ok(aggregates[2][0].$match.date.$gte < aggregates[2][0].$match.date.$lt);
    assert.equal(aggregates[3][0].$match.type, "expense");
    assert.ok(aggregates[3][0].$match.date.$gte < aggregates[3][0].$match.date.$lt);
  } finally {
    Transaction.aggregate = originalAggregate;
    Transaction.find = originalFind;
  }
});
