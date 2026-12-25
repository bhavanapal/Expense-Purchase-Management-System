import type { Request, Response } from "express";
import Expense from "../../../models/Expense.js";
import Purchase from "../../../models/Purchase.js";
import Payment from "../../../models/Transaction.js";
import Vendor from "../../../models/Vendor.js";
import { ApiError } from "../../../utils/ApiError.js";

const getDateRange = (req: Request) => {
  const schema = (value: unknown) => {
    if (typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return null;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value
    ) {
      return null;
    }

    return date;
  };

  const from = schema(req.query.from);
  const to = schema(req.query.to);

  if (!from || !to || from > to) {
    throw new ApiError(
      400,
      "Provide valid from and to dates (YYYY-MM-DD)"
    );
  }

  const end = new Date(to);
  end.setUTCDate(end.getUTCDate() + 1);

  return { from, to: end };
};

// Monthly expense report
export const getMonthlyExpenseReport = async (
  req: Request,
  res: Response
) => {
  const { from, to } = getDateRange(req);

  const report = await Expense.aggregate([
    {
      $match: {
        expenseDate: { $gte: from, $lt: to },
        status: { $in: ["approved", "paid"] }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: "$expenseDate" },
          month: { $month: "$expenseDate" }
        },
        totalExpenses: { $sum: "$amountMinor" },
        totalRecords: { $sum: 1 }
      }
    },
    {
      $sort: {
        "_id.year": 1,
        "_id.month": 1
      }
    }
  ]);

  res.json({
    success: true,
    currency: "INR",
    data: report
  });
};

// Monthly purchase report
export const getMonthlyPurchaseReport = async (
  req: Request,
  res: Response
) => {
  const { from, to } = getDateRange(req);

  const report = await Purchase.aggregate([
    {
      $match: {
        purchaseDate: { $gte: from, $lt: to },
        status: "approved"
      }
    },
    {
      $group: {
        _id: {
          year: { $year: "$purchaseDate" },
          month: { $month: "$purchaseDate" }
        },
        totalPurchases: { $sum: "$totalMinor" },
        totalRecords: { $sum: 1 }
      }
    },
    {
      $sort: {
        "_id.year": 1,
        "_id.month": 1
      }
    }
  ]);

  res.json({
    success: true,
    currency: "INR",
    data: report
  });
};

// Payment report
export const getPaymentReport = async (
  req: Request,
  res: Response
) => {
  const { from, to } = getDateRange(req);

  const report = await Payment.aggregate([
    {
      $match: {
        paymentDate: { $gte: from, $lt: to },
        status: "completed"
      }
    },
    {
      $group: {
        _id: "$method",
        totalAmount: { $sum: "$amountMinor" },
        totalPayments: { $sum: 1 }
      }
    },
    {
      $sort: { totalAmount: -1 }
    }
  ]);

  res.json({
    success: true,
    currency: "INR",
    data: report
  });
};

// Vendor outstanding report
export const getVendorOutstandingReport = async (
  _req: Request,
  res: Response
) => {
  const report = await Purchase.aggregate([
    {
      $match: {
        status: "approved"
      }
    },
    {
      $lookup: {
        from: "payments",
        let: { purchaseId: "$_id" },
        pipeline: [
          {
            $match: {
              status: "completed",
              $expr: {
                $eq: ["$purchase", "$$purchaseId"]
              }
            }
          },
          {
            $group: {
              _id: null,
              paidAmount: { $sum: "$amountMinor" }
            }
          }
        ],
        as: "paymentInfo"
      }
    },
    {
      $addFields: {
        paidAmount: {
          $ifNull: [
            { $arrayElemAt: ["$paymentInfo.paidAmount", 0] },
            0
          ]
        }
      }
    },
    {
      $addFields: {
        outstanding: {
          $subtract: ["$totalMinor", "$paidAmount"]
        }
      }
    },
    {
      $match: {
        outstanding: { $gt: 0 }
      }
    },
    {
      $group: {
        _id: "$vendor",
        totalOutstanding: { $sum: "$outstanding" },
        invoiceCount: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: "vendors",
        localField: "_id",
        foreignField: "_id",
        as: "vendorInfo"
      }
    },
    {
      $unwind: "$vendorInfo"
    },
    {
      $project: {
        _id: 0,
        vendorId: "$_id",
        vendorName: "$vendorInfo.name",
        totalOutstanding: 1,
        invoiceCount: 1
      }
    },
    {
      $sort: {
        totalOutstanding: -1
      }
    }
  ]);

  res.json({
    success: true,
    currency: "INR",
    data: report
  });
};

// Expense category report
export const getExpenseCategoryReport = async (
  req: Request,
  res: Response
) => {
  const { from, to } = getDateRange(req);

  const report = await Expense.aggregate([
    {
      $match: {
        expenseDate: { $gte: from, $lt: to },
        status: { $in: ["approved", "paid"] }
      }
    },
    {
      $group: {
        _id: "$category",
        totalAmount: { $sum: "$amountMinor" },
        count: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: "categories",
        localField: "_id",
        foreignField: "_id",
        as: "categoryInfo"
      }
    },
    {
      $unwind: "$categoryInfo"
    },
    {
      $project: {
        _id: 0,
        categoryId: "$_id",
        categoryName: "$categoryInfo.name",
        totalAmount: 1,
        count: 1
      }
    },
    {
      $sort: {
        totalAmount: -1
      }
    }
  ]);

  res.json({
    success: true,
    currency: "INR",
    data: report
  });
};
