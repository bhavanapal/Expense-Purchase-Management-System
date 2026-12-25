import type { Request, Response } from "express";
import * as purchaseService from "../../../services/purchase.service.js";

interface ExpenseParams {
  id: string;
}

export const createPurchase = async (
  req: Request,
  res: Response
) => {
  const purchase = await purchaseService.createPurchase(
    req.userId!,
    req.body
  );

  res.status(201).json({
    success: true,
    message: "Purchase created successfully",
    data: purchase
  });
};

export const getPurchases = async (
  req: Request,
  res: Response
) => {
  const result = await purchaseService.getPurchases(
    req.userId!,
    req.query
  );

  res.json({
    success: true,
    ...result
  });
};

export const getPurchase = async (
  req: Request<ExpenseParams>,
  res: Response
) => {
  const result = await purchaseService.getPurchaseById(
    req.userId!,
    req.params.id
  );

  res.json({
    success: true,
    data: result
  });
};

export const updatePurchase = async (
  req: Request<ExpenseParams>,
  res: Response
) => {
  const purchase = await purchaseService.updatePurchase(
    req.userId!,
    req.params.id,
    req.body
  );

  res.json({
    success: true,
    message: "Purchase updated successfully",
    data: purchase
  });
};

export const deletePurchase = async (
  req: Request<ExpenseParams>,
  res: Response
) => {
  await purchaseService.deletePurchase(
    req.userId!,
    req.params.id
  );

  res.json({
    success: true,
    message: "Purchase deleted successfully"
  });
};

export const recordPurchasePayment = async (
  req: Request<ExpenseParams>,
  res: Response
) => {
  const result = await purchaseService.recordPurchasePayment(
    req.userId!,
    req.params.id,
    req.body
  );

  res.status(201).json({
    success: true,
    message: "Purchase payment recorded successfully",
    data: result
  });
};