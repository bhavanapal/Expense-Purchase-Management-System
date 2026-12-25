import { Types } from "mongoose";

import Expense from "../models/Expense.js";
import Purchase from "../models/Purchase.js";
import Transaction from "../models/Transaction.js";
import Vendor from "../models/Vendor.js";

// Helper function for rounding amounts
const roundAmount = (amount: number): number => {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
};

export const getDashboardStats = async (userId: string) => {

  const userObjectId = new Types.ObjectId(userId);

  const [
    expenseSummary,
    purchaseSummary,
    categorySummary,
    paymentModeSummary,
    gstSummary,
    monthlyExpenseSummary,
    monthlyPurchaseSummary,
    vendorCount,
    vendorPurchaseSummary,
    recentTransactions
  ] = await Promise.all([

    // 1. Total expenses and cash vs online expenses
    Expense.aggregate([
      {
        $match: {
          user: userObjectId
        }
      },
      {
        $group: {
          _id: null,

          totalExpenses: {
            $sum: "$totalAmount"
          },

          cashExpenses: {
            $sum: {
              $cond: [
                { $eq: ["$paymentMode", "Cash"] },
                "$totalAmount",
                0
              ]
            }
          },

          onlineExpenses: {
            $sum: {
              $cond: [
                {
                  $in: [
                    "$paymentMode",
                    ["UPI", "Bank", "Card"]
                  ]
                },
                "$totalAmount",
                0
              ]
            }
          }
        }
      }
    ]),

    // 2. Total purchases, paid and outstanding
    Purchase.aggregate([
      {
        $match: {
          user: userObjectId
        }
      },
      {
        $group: {
          _id: null,

          totalPurchases: {
            $sum: "$invoiceTotal"
          },

          totalPaid: {
            $sum: "$amountPaid"
          },

          outstanding: {
            $sum: "$balanceDue"
          }
        }
      }
    ]),

    // 3. Expense category breakdown
    Expense.aggregate([
      {
        $match: {
          user: userObjectId
        }
      },
      {
        $group: {
          _id: "$category",
          amount: {
            $sum: "$totalAmount"
          }
        }
      },
      {
        $sort: {
          amount: -1
        }
      },
      {
        $project: {
          _id: 0,
          category: "$_id",
          amount: 1
        }
      }
    ]),

    // 4. Payment mode breakdown
    Expense.aggregate([
      {
        $match: {
          user: userObjectId
        }
      },
      {
        $group: {
          _id: "$paymentMode",
          amount: {
            $sum: "$totalAmount"
          }
        }
      },
      {
        $project: {
          _id: 0,
          mode: "$_id",
          amount: 1
        }
      },
      {
        $sort: {
          amount: -1
        }
      }
    ]),

    // 5. GST vs Non-GST purchases
    Purchase.aggregate([
      {
        $match: {
          user: userObjectId
        }
      },
      {
        $group: {
          _id: "$gstApplicable",
          amount: {
            $sum: "$invoiceTotal"
          },
          count: {
            $sum: 1
          }
        }
      },
      {
        $project: {
          _id: 0,
          gstApplicable: "$_id",
          amount: 1,
          count: 1
        }
      }
    ]),

    // 6. Monthly expense summary
    Expense.aggregate([
      {
        $match: {
          user: userObjectId
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" }
          },
          expenses: {
            $sum: "$totalAmount"
          }
        }
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1
        }
      },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          month: "$_id.month",
          expenses: 1
        }
      }
    ]),

    // 7. Monthly purchase summary
    Purchase.aggregate([
      {
        $match: {
          user: userObjectId
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$purchaseDate" },
            month: { $month: "$purchaseDate" }
          },
          purchases: {
            $sum: "$invoiceTotal"
          }
        }
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1
        }
      },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          month: "$_id.month",
          purchases: 1
        }
      }
    ]),

    // 8. Total vendors
    Vendor.countDocuments({
      user: userObjectId
    }),

    // 9. Top 5 vendors by outstanding amount
    Purchase.aggregate([
      {
        $match: {
          user: userObjectId
        }
      },
      {
        $group: {
          _id: "$vendor",
          totalPurchases: {
            $sum: "$invoiceTotal"
          },
          outstanding: {
            $sum: "$balanceDue"
          }
        }
      },
      {
        $sort: {
          outstanding: -1
        }
      },
      {
        $limit: 5
      }
    ]),

    // 10. Recent transactions
    Transaction.find({
      user: userId
    })
      .sort({ date: -1 })
      .limit(5)
      .lean()

  ]);

  // Default values if no expenses or purchases exist
  const expense = expenseSummary[0] || {
    totalExpenses: 0,
    cashExpenses: 0,
    onlineExpenses: 0
  };

  const purchase = purchaseSummary[0] || {
    totalPurchases: 0,
    totalPaid: 0,
    outstanding: 0
  };

  const gstPurchase = gstSummary.find(
    (item: any) => item.gstApplicable === true
  );

  const nonGstPurchase = gstSummary.find(
    (item: any) => item.gstApplicable === false
  );

  // Get vendor names for top vendors
  const vendorIds = vendorPurchaseSummary.map(
    (item: any) => item._id
  );

  const vendors = await Vendor.find({
    _id: { $in: vendorIds },
    user: userId
  }).select("vendorName");

  const vendorMap = new Map(
    vendors.map((vendor: any) => [
      vendor._id.toString(),
      vendor.vendorName
    ])
  );

  const topVendors = vendorPurchaseSummary.map((item: any) => ({
    vendorId: item._id,
    vendorName: vendorMap.get(item._id.toString()) || "Unknown Vendor",
    totalPurchases: roundAmount(item.totalPurchases),
    outstanding: roundAmount(item.outstanding)
  }));

  // Return dashboard data
  return {
    summary: {
      totalExpenses: roundAmount(expense.totalExpenses),
      totalPurchases: roundAmount(purchase.totalPurchases),
      totalPaid: roundAmount(purchase.totalPaid),
      outstanding: roundAmount(purchase.outstanding),

      cashExpenses: roundAmount(expense.cashExpenses),
      onlineExpenses: roundAmount(expense.onlineExpenses),

      gstPurchases: roundAmount(gstPurchase?.amount || 0),
      nonGstPurchases: roundAmount(nonGstPurchase?.amount || 0),

      gstPurchaseCount: gstPurchase?.count || 0,
      nonGstPurchaseCount: nonGstPurchase?.count || 0,

      totalVendors: vendorCount
    },

    expenseCategories: categorySummary.map((item: any) => ({
      category: item.category || "Uncategorized",
      amount: roundAmount(item.amount)
    })),

    paymentModes: paymentModeSummary.map((item: any) => ({
      mode: item.mode || "Unknown",
      amount: roundAmount(item.amount)
    })),

    monthlyExpenses: monthlyExpenseSummary.map((item: any) => ({
      year: item.year,
      month: item.month,
      expenses: roundAmount(item.expenses)
    })),

    monthlyPurchases: monthlyPurchaseSummary.map((item: any) => ({
      year: item.year,
      month: item.month,
      purchases: roundAmount(item.purchases)
    })),

    topVendors,

    recentTransactions
  };
};