import mongoose from "mongoose";
import Transaction from "../models/Transaction.js";

function monthStart(date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function nextMonthStart(date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1));
}

function rangeQuery(start, end) {
  return {
    $gte: start,
    $lt: end
  };
}

function sumForType(rows, type) {
  return rows.find((row) => row._id === type)?.totalMinor ?? 0;
}

export async function getSummary(req, res, next) {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId);
    const now = new Date();
    const currentStart = monthStart(now);
    const currentEnd = nextMonthStart(now);
    const totals = await Transaction.aggregate([
      { $match: { userId } },
      { $group: { _id: "$type", totalMinor: { $sum: "$amountMinor" } } }
    ]);
    const currentExpense = await Transaction.aggregate([
      {
        $match: {
          userId,
          type: "expense",
          date: rangeQuery(currentStart, currentEnd)
        }
      },
      { $group: { _id: null, totalMinor: { $sum: "$amountMinor" } } }
    ]);
    const recent = await Transaction.find({ userId })
      .sort({ date: -1, createdAt: -1 })
      .limit(6);

    const incomeMinor = sumForType(totals, "income");
    const expenseMinor = sumForType(totals, "expense");
    return res.status(200).json({
      totals: {
        income: incomeMinor / 100,
        expenses: expenseMinor / 100,
        balance: (incomeMinor - expenseMinor) / 100,
        currentMonthSpending: (currentExpense[0]?.totalMinor ?? 0) / 100
      },
      recentTransactions: recent.map((transaction) => ({
        id: transaction.id,
        type: transaction.type,
        amount: transaction.amountMinor / 100,
        category: transaction.category,
        description: transaction.description,
        date: transaction.date
      }))
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAnalytics(req, res, next) {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId);
    const now = new Date();
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));
    const end = nextMonthStart(now);
    const monthly = await Transaction.aggregate([
      { $match: { userId, date: rangeQuery(start, end) } },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" },
            type: "$type"
          },
          totalMinor: { $sum: "$amountMinor" }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);
    const categoryRows = await Transaction.aggregate([
      {
        $match: {
          userId,
          type: "expense",
          date: rangeQuery(monthStart(now), end)
        }
      },
      { $group: { _id: "$category", totalMinor: { $sum: "$amountMinor" } } },
      { $sort: { totalMinor: -1 } }
    ]);

    const monthlyByKey = new Map(
      monthly.map((row) => [
        `${row._id.year}-${row._id.month}`,
        { year: row._id.year, month: row._id.month, income: 0, expenses: 0 }
      ])
    );
    for (const row of monthly) {
      const key = `${row._id.year}-${row._id.month}`;
      const bucket = monthlyByKey.get(key);
      bucket[row._id.type === "income" ? "income" : "expenses"] = row.totalMinor / 100;
    }

    const monthlyTotals = [];
    for (let offset = 0; offset < 6; offset += 1) {
      const date = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + offset, 1));
      const key = `${date.getUTCFullYear()}-${date.getUTCMonth() + 1}`;
      monthlyTotals.push(monthlyByKey.get(key) ?? {
        year: date.getUTCFullYear(),
        month: date.getUTCMonth() + 1,
        income: 0,
        expenses: 0
      });
    }

    return res.status(200).json({
      monthly: monthlyTotals,
      categories: categoryRows.map((row) => ({
        category: row._id,
        amount: row.totalMinor / 100
      }))
    });
  } catch (error) {
    return next(error);
  }
}

