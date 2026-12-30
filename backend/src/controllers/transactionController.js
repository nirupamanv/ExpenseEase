import mongoose from "mongoose";
import Transaction from "../models/Transaction.js";
import {
  escapeRegex,
  minorUnitsToRupees,
  rupeesToMinorUnits,
  validateTransaction
} from "../validators/transactionValidator.js";

function presentTransaction(transaction) {
  return {
    id: transaction.id,
    type: transaction.type,
    amount: minorUnitsToRupees(transaction.amountMinor),
    category: transaction.category,
    description: transaction.description,
    date: transaction.date,
    createdAt: transaction.createdAt,
    updatedAt: transaction.updatedAt
  };
}

function validId(id) {
  return mongoose.isValidObjectId(id);
}

function dateBound(value, inclusiveEnd = false) {
  const parsed = new Date(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !inclusiveEnd) {
    return { date: parsed, operator: inclusiveEnd ? "$lte" : "$gte" };
  }
  parsed.setUTCDate(parsed.getUTCDate() + 1);
  return { date: parsed, operator: "$lt" };
}

export async function createTransaction(req, res, next) {
  try {
    const error = validateTransaction(req.body);
    if (error) {
      res.status(400);
      throw new Error(error);
    }

    const transaction = await Transaction.create({
      userId: req.userId,
      type: req.body.type,
      amountMinor: rupeesToMinorUnits(req.body.amount),
      category: req.body.category,
      description: req.body.description.trim(),
      date: new Date(req.body.date)
    });
    return res.status(201).json({ transaction: presentTransaction(transaction) });
  } catch (error) {
    return next(error);
  }
}

export async function listTransactions(req, res, next) {
  try {
    const { type, category, search, from, to } = req.query;
    const filter = { userId: req.userId };
    if (type !== undefined) {
      if (!["income", "expense"].includes(type)) {
        res.status(400);
        throw new Error("Type must be income or expense.");
      }
      filter.type = type;
    }
    if (category !== undefined) filter.category = category;
    if (search !== undefined) {
      if (typeof search !== "string" || search.length > 100) {
        res.status(400);
        throw new Error("Search must be 100 characters or fewer.");
      }
      filter.description = { $regex: escapeRegex(search), $options: "i" };
    }
    if (from !== undefined || to !== undefined) {
      const dateFilter = {};
      let fromDate;
      let toDate;
      if (from !== undefined) {
        fromDate = new Date(from);
        if (Number.isNaN(fromDate.getTime())) {
          res.status(400);
          throw new Error("Invalid start date.");
        }
        dateFilter.$gte = fromDate;
      }
      if (to !== undefined) {
        toDate = new Date(to);
        if (Number.isNaN(toDate.getTime())) {
          res.status(400);
          throw new Error("Invalid end date.");
        }
        const upperBound = dateBound(to, true);
        dateFilter[upperBound.operator] = upperBound.date;
      }
      if (fromDate && toDate && fromDate > toDate) {
        res.status(400);
        throw new Error("Start date must be on or before end date.");
      }
      filter.date = dateFilter;
    }

    const transactions = await Transaction.find(filter).sort({ date: -1, createdAt: -1 });
    return res.status(200).json({ transactions: transactions.map(presentTransaction) });
  } catch (error) {
    return next(error);
  }
}

export async function getTransaction(req, res, next) {
  try {
    if (!validId(req.params.id)) {
      res.status(400);
      throw new Error("Invalid transaction id.");
    }
    const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.userId });
    if (!transaction) {
      res.status(404);
      throw new Error("Transaction not found.");
    }
    return res.status(200).json({ transaction: presentTransaction(transaction) });
  } catch (error) {
    return next(error);
  }
}

export async function updateTransaction(req, res, next) {
  try {
    if (!validId(req.params.id)) {
      res.status(400);
      throw new Error("Invalid transaction id.");
    }

    const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.userId });
    if (!transaction) {
      res.status(404);
      throw new Error("Transaction not found.");
    }

    const candidate = {
      type: req.body?.type ?? transaction.type,
      amount: req.body?.amount ?? minorUnitsToRupees(transaction.amountMinor),
      category: req.body?.category ?? transaction.category,
      description: req.body?.description ?? transaction.description,
      date: req.body?.date ?? transaction.date.toISOString()
    };
    const error = validateTransaction(candidate);
    if (error) {
      res.status(400);
      throw new Error(error);
    }

    transaction.type = candidate.type;
    transaction.amountMinor = rupeesToMinorUnits(candidate.amount);
    transaction.category = candidate.category;
    transaction.description = candidate.description.trim();
    transaction.date = new Date(candidate.date);
    await transaction.save();

    return res.status(200).json({ transaction: presentTransaction(transaction) });
  } catch (error) {
    return next(error);
  }
}

export async function deleteTransaction(req, res, next) {
  try {
    if (!validId(req.params.id)) {
      res.status(400);
      throw new Error("Invalid transaction id.");
    }
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });
    if (!transaction) {
      res.status(404);
      throw new Error("Transaction not found.");
    }
    return res.status(200).json({ message: "Transaction deleted successfully." });
  } catch (error) {
    return next(error);
  }
}

