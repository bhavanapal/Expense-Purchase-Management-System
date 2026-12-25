import type { Request, Response } from "express";
import * as expenseService from "../../../services/expense.service.js";

interface ExpenseParams {
  id: string;
}

export const createExpense = async (
  req: Request,
  res: Response
) => {
  const expense = await expenseService.createExpense(
    req.userId!,
    req.body
  );

  res.status(201).json({
    success: true,
    message: "Expense created successfully",
    data: expense
  });
};

export const getExpenses = async (
  req: Request,
  res: Response
) => {
  const result = await expenseService.getExpenses(
    req.userId!,
    req.query
  );

  res.json({
    success: true,
    ...result
  });
};

export const getExpense = async (
  req: Request<ExpenseParams>,
  res: Response
) => {
  const expense = await expenseService.getExpenseById(
    req.userId!,
    req.params.id
  );

  res.status(200).json({
    success: true,
    data: expense
  });
};

export const updateExpense = async (
  req: Request<ExpenseParams>,
  res: Response
) => {
  const expense = await expenseService.updateExpense(
    req.userId!,
    req.params.id,
    req.body
  );

  res.json({
    success: true,
    message: "Expense updated successfully",
    data: expense
  });
};

export const deleteExpense = async (
  req: Request<ExpenseParams>,
  res: Response
) => {
  await expenseService.deleteExpense(
    req.userId!,
    req.params.id
  );

  res.json({
    success: true,
    message: "Expense deleted successfully"
  });
};