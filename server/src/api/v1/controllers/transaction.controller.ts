import type { Request, Response } from "express";
import * as transactionService from "../../../services/transaction.service.js";

interface ExpenseParams {
  id: string;
}

export const createTransaction = async (
  req: Request,
  res: Response
) => {
  const transaction = await transactionService.createTransaction(
    req.userId!,
    req.body
  );

  res.status(201).json({
    success: true,
    message: "Transaction created successfully",
    data: transaction
  });
};

export const getTransactions = async (
  req: Request,
  res: Response
) => {
  const result = await transactionService.getTransactions(
    req.userId!,
    req.query
  );

  res.json({
    success: true,
    ...result
  });
};

export const getTransaction = async (
  req: Request<ExpenseParams>,
  res: Response
) => {
  const transaction = await transactionService.getTransactionById(
    req.userId!,
    req.params.id
  );

  res.json({
    success: true,
    data: transaction
  });
};
