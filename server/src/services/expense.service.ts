import Expense from "../models/Expense.js";
import Transaction from "../models/Transaction.js";
import { generateId } from "../utils/generateId.js";
import { calculateGST } from "../utils/calculations.js";

export const createExpense = async (
  userId: string,
  data: any
) => {
  const gst = calculateGST(
    data.amount,
    data.gstApplicable,
    data.gstApplicable ? data.gstRate : 0
  );

  const expense = await Expense.create({
    ...data,
    ...gst,
    expenseId: generateId("EXP"),
    user: userId
  });

  return expense;
};

export const getExpenses = async (
  userId: string,
  filters: any
) => {
  const query: any = { user: userId };

  if (filters.category) {
    query.category = filters.category;
  }

  if (filters.paymentMode) {
    query.paymentMode = filters.paymentMode;
  }

  if (filters.from || filters.to) {
    query.date = {};

    if (filters.from) query.date.$gte = new Date(filters.from);
    if (filters.to) query.date.$lte = new Date(filters.to);
  }

  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));

  const [expenses, total] = await Promise.all([
    Expense.find(query)
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Expense.countDocuments(query)
  ]);

  return {
    expenses,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};

export const getExpenseById = async (
  userId: string,
  id: string
) => {
  const expense = await Expense.findOne({
    _id: id,
    user: userId
  });

  if (!expense) {
    throw Object.assign(new Error("Expense not found"), {
      statusCode: 404
    });
  }

  return expense;
};

export const updateExpense = async (
  userId: string,
  id: string,
  data: any
) => {
  const expense = await getExpenseById(userId, id);

  const updated = {
    ...data
  };

  const amount = data.amount ?? expense.amount;
  const gstApplicable = data.gstApplicable ?? expense.gstApplicable;
  const gstRate = data.gstRate ?? expense.gstRate;

  const gst = calculateGST(
    amount,
    gstApplicable,
    gstApplicable ? gstRate : 0
  );

  Object.assign(expense, updated, gst);

  await expense.save();

  return expense;
};

export const deleteExpense = async (
  userId: string,
  id: string
) => {
  const expense = await getExpenseById(userId, id);

  const linked = await Transaction.exists({
    user: userId,
    transactionType: "Expense",
    reference: expense.expenseId
  });

  if (linked) {
    throw Object.assign(
      new Error("Expense has linked transactions"),
      { statusCode: 409 }
    );
  }

  await expense.deleteOne();

  return expense;
};