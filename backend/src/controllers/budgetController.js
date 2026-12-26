import mongoose from "mongoose";
import Budget from "../models/Budget.js";
import Transaction from "../models/Transaction.js";
import { minorUnitsToRupees, rupeesToMinorUnits } from "../validators/transactionValidator.js";

function parseMonthYear(input) {
  const now = new Date();
  const month = input.month === undefined ? now.getUTCMonth() + 1 : Number(input.month);
  const year = input.year === undefined ? now.getUTCFullYear() : Number(input.year);
  if (!Number.isInteger(month) || month < 1 || month > 12 ||
      !Number.isInteger(year) || year < 2000 || year > 9999) {
    return null;
  }
  return { month, year };
}

function monthRange(month, year) {
  return {
    start: new Date(Date.UTC(year, month - 1, 1)),
    end: new Date(Date.UTC(year, month, 1))
  };
}

async function spendingForMonth(userId, month, year) {
  const { start, end } = monthRange(month, year);
  const result = await Transaction.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        type: "expense",
        date: { $gte: start, $lt: end }
      }
    },
    { $group: { _id: null, totalMinor: { $sum: "$amountMinor" } } }
  ]);
  return result[0]?.totalMinor ?? 0;
}

async function presentBudget(budget) {
  const spentMinor = await spendingForMonth(budget.userId, budget.month, budget.year);
  const budgetAmount = minorUnitsToRupees(budget.amountMinor);
  const spent = minorUnitsToRupees(spentMinor);
  return {
    id: budget.id,
    month: budget.month,
    year: budget.year,
    amount: budgetAmount,
    spent,
    remaining: budgetAmount - spent,
    exceeded: spentMinor > budget.amountMinor
  };
}

function validateAmount(amount) {
  return rupeesToMinorUnits(amount);
}

async function saveBudget(req, res, next, existingBudget = null) {
  try {
    const monthYear = parseMonthYear(req.body ?? {});
    const amountMinor = validateAmount(req.body?.amount);
    if (!monthYear || amountMinor === null) {
      res.status(400);
      throw new Error("Provide a valid month, year, and positive budget amount with up to two decimals.");
    }

    let budget = existingBudget;
    if (budget) {
      budget.month = monthYear.month;
      budget.year = monthYear.year;
      budget.amountMinor = amountMinor;
    } else {
      budget = new Budget({
        userId: req.userId,
        month: monthYear.month,
        year: monthYear.year,
        amountMinor
      });
    }
    await budget.save();
    return res.status(existingBudget ? 200 : 201).json({ budget: await presentBudget(budget) });
  } catch (error) {
    return next(error);
  }
}

export async function createBudget(req, res, next) {
  return saveBudget(req, res, next);
}

export async function listBudgets(req, res, next) {
  try {
    const monthYear = parseMonthYear(req.query ?? {});
    if (!monthYear) {
      res.status(400);
      throw new Error("Provide a valid month and year.");
    }
    const budgets = await Budget.find({
      userId: req.userId,
      month: monthYear.month,
      year: monthYear.year
    });
    const presented = await Promise.all(budgets.map(presentBudget));
    return res.status(200).json({ budgets: presented });
  } catch (error) {
    return next(error);
  }
}

export async function updateBudget(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400);
      throw new Error("Invalid budget id.");
    }
    const budget = await Budget.findOne({ _id: req.params.id, userId: req.userId });
    if (!budget) {
      res.status(404);
      throw new Error("Budget not found.");
    }
    return saveBudget(req, res, next, budget);
  } catch (error) {
    return next(error);
  }
}

