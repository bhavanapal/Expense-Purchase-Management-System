import mongoose from "mongoose";

import Purchase from "../models/Purchase.js";
import Vendor from "../models/Vendor.js";
import Transaction from "../models/Transaction.js";

import { generateId } from "../utils/generateId.js";
import {
  calculateGST,
  calculatePaymentStatus,
  roundMoney
} from "../utils/calculations.js";

export const createPurchase = async (
  userId: string,
  data: any
) => {
  const vendor = await Vendor.findOne({
    _id: data.vendor,
    user: userId
  });

  if (!vendor) {
    throw Object.assign(new Error("Vendor not found"), {
      statusCode: 404
    });
  }

  const gst = calculateGST(
    data.taxableAmount,
    data.gstApplicable,
    data.gstApplicable ? data.gstRate : 0
  );

  const purchase = await Purchase.create({
    ...data,
    gstRate: gst.gstRate,
    gstAmount: gst.gstAmount,
    invoiceTotal: gst.totalAmount,
    amountPaid: 0,
    balanceDue: gst.totalAmount,
    paymentStatus: "Unpaid",
    purchaseId: generateId("PUR"),
    user: userId
  });

  return purchase;
};

export const getPurchases = async (
  userId: string,
  filters: any
) => {
  const query: any = { user: userId };

  if (filters.paymentStatus) {
    query.paymentStatus = filters.paymentStatus;
  }

  if (filters.vendor) {
    query.vendor = filters.vendor;
  }

  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));

  const [purchases, total] = await Promise.all([
    Purchase.find(query)
      .populate("vendor", "vendorId vendorName contactNumber gstin")
      .sort({ purchaseDate: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Purchase.countDocuments(query)
  ]);

  return {
    purchases,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};

export const getPurchaseById = async (
  userId: string,
  id: string
) => {
  const purchase = await Purchase.findOne({
    _id: id,
    user: userId
  }).populate("vendor");

  if (!purchase) {
    throw Object.assign(new Error("Purchase not found"), {
      statusCode: 404
    });
  }

  const payments = await Transaction.find({
    user: userId,
    purchase: purchase._id
  }).sort({ date: -1 });

  return { purchase, payments };
};

export const updatePurchase = async (
  userId: string,
  id: string,
  data: any
) => {
  const purchase = await Purchase.findOne({
    _id: id,
    user: userId
  });

  if (!purchase) {
    throw Object.assign(new Error("Purchase not found"), {
      statusCode: 404
    });
  }

  if (data.vendor) {
    const vendor = await Vendor.findOne({
      _id: data.vendor,
      user: userId
    });

    if (!vendor) {
      throw Object.assign(new Error("Vendor not found"), {
        statusCode: 404
      });
    }
  }

  const taxableAmount = data.taxableAmount ?? purchase.taxableAmount;
  const gstApplicable = data.gstApplicable ?? purchase.gstApplicable;
  const gstRate = data.gstRate ?? purchase.gstRate;

  const gst = calculateGST(
    taxableAmount,
    gstApplicable,
    gstApplicable ? gstRate : 0
  );

  if (gst.totalAmount < purchase.amountPaid) {
    throw Object.assign(
      new Error("Invoice total cannot be less than payments already recorded"),
      { statusCode: 409 }
    );
  }

  Object.assign(purchase, data);

  purchase.gstRate = gst.gstRate;
  purchase.gstAmount = gst.gstAmount;
  purchase.invoiceTotal = gst.totalAmount;

  const status = calculatePaymentStatus(
    purchase.invoiceTotal,
    purchase.amountPaid
  );

  purchase.balanceDue = status.balanceDue;
  purchase.paymentStatus = status.paymentStatus;

  await purchase.save();

  return purchase;
};

export const deletePurchase = async (
  userId: string,
  id: string
) => {
  const purchase = await Purchase.findOne({
    _id: id,
    user: userId
  });

  if (!purchase) {
    throw Object.assign(new Error("Purchase not found"), {
      statusCode: 404
    });
  }

  const linkedPayments = await Transaction.exists({
    user: userId,
    purchase: purchase._id
  });

  if (linkedPayments || purchase.amountPaid > 0) {
    throw Object.assign(
      new Error("Cannot delete purchase with recorded payments"),
      { statusCode: 409 }
    );
  }

  await purchase.deleteOne();

  return purchase;
};

// IMPORTANT:
// Configure MongoDB as a replica set to use this payment operation.

export const recordPurchasePayment = async (
  userId: string,
  id: string,
  data: any
) => {
  const session = await mongoose.startSession();

  try {
    let result: any;

    await session.withTransaction(async () => {
      const purchase = await Purchase.findOne({
        _id: id,
        user: userId
      }).session(session);

      if (!purchase) {
        throw Object.assign(new Error("Purchase not found"), {
          statusCode: 404
        });
      }

      const amount = roundMoney(data.amount);

      if (amount > purchase.balanceDue) {
        throw Object.assign(
          new Error("Payment exceeds outstanding balance"),
          { statusCode: 409 }
        );
      }

      purchase.amountPaid = roundMoney(
        purchase.amountPaid + amount
      );

      const status = calculatePaymentStatus(
        purchase.invoiceTotal,
        purchase.amountPaid
      );

      purchase.balanceDue = status.balanceDue;
      purchase.paymentStatus = status.paymentStatus;

      await purchase.save({ session });

      const [transaction] = await Transaction.create(
        [
          {
            transactionId: generateId("TXN"),
            user: userId,
            date: data.date || new Date(),
            transactionType: "Purchase Payment",
            description: `Payment for ${purchase.purchaseId}`,
            reference: purchase.purchaseId,
            paymentMode: data.paymentMode,
            amount,
            remarks: data.remarks || "",
            purchase: purchase._id
          }
        ],
        { session }
      );

      result = { purchase, transaction };
    });

    return result;
  } finally {
    await session.endSession();
  }
};