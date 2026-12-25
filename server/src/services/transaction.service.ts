import Transaction from "../models/Transaction.js";
import Expense from "../models/Expense.js";
import Purchase from "../models/Purchase.js";
import { generateId } from "../utils/generateId.js";
import { roundMoney } from "../utils/calculations.js";

export const createTransaction = async (
  userId: string,
  data: any
) => {
  // Purchase payments must use the dedicated payment endpoint.
  if (data.transactionType === "Purchase Payment") {
    throw Object.assign(
      new Error("Use the purchase payment endpoint"),
      { statusCode: 400 }
    );
  }

  if (data.transactionType === "Expense") {
    const expense = await Expense.findOne({
      user: userId,
      expenseId: data.reference
    });

    if (!expense) {
      throw Object.assign(
        new Error("A valid Expense ID is required"),
        { statusCode: 400 }
      );
    }

    if (roundMoney(expense.totalAmount) !== roundMoney(data.amount)) {
      throw Object.assign(
        new Error("Transaction amount must match the referenced expense total"),
        { statusCode: 400 }
      );
    }

    const existing = await Transaction.exists({
      user: userId,
      transactionType: "Expense",
      reference: expense.expenseId
    });

    if (existing) {
      throw Object.assign(
        new Error("An expense transaction already exists"),
        { statusCode: 409 }
      );
    }
  }

  if (data.transactionType === "Income" && data.reference) {
    const purchase = await Purchase.findOne({
      user: userId,
      purchaseId: data.reference
    });

    if (purchase) {
      throw Object.assign(
        new Error("Purchase payments must use the purchase payment endpoint"),
        { statusCode: 400 }
      );
    }
  }

  return Transaction.create({
    ...data,
    transactionId: generateId("TXN"),
    user: userId
  });
};

export const getTransactions = async (
  userId: string,
  filters: any
) => {
  const query: any = { user: userId };

  if (filters.transactionType) {
    query.transactionType = filters.transactionType;
  }

  if (filters.paymentMode) {
    query.paymentMode = filters.paymentMode;
  }

  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));

  const [transactions, total] = await Promise.all([
    Transaction.find(query)
      .populate("purchase", "purchaseId invoiceNumber invoiceTotal")
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Transaction.countDocuments(query)
  ]);

  return {
    transactions,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};

export const getTransactionById = async (
  userId: string,
  id: string
) => {
  const transaction = await Transaction.findOne({
    _id: id,
    user: userId
  }).populate("purchase");

  if (!transaction) {
    throw Object.assign(
      new Error("Transaction not found"),
      { statusCode: 404 }
    );
  }

  return transaction;
};