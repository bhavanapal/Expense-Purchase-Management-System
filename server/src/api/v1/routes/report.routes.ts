
import { Router } from "express";

import { authenticate } from "../middlewares/auth-middleware.js";
// import { authorize } from "../middlewares/authorize-middleware.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

import {
  getMonthlyExpenseReport,
  getMonthlyPurchaseReport,
  getPaymentReport,
  getVendorOutstandingReport,
  getExpenseCategoryReport
} from "../controllers/report.controller.js";

const router = Router();

router.use(authenticate);

// router.use(
//   authorize("admin", "accountant", "manager")
// );

router.get(
  "/monthly-expenses",
  asyncHandler(getMonthlyExpenseReport)
);

router.get(
  "/monthly-purchases",
  asyncHandler(getMonthlyPurchaseReport)
);

router.get(
  "/payments",
  asyncHandler(getPaymentReport)
);

router.get(
  "/vendor-outstanding",
  asyncHandler(getVendorOutstandingReport)
);

router.get(
  "/expense-categories",
  asyncHandler(getExpenseCategoryReport)
);

export default router;
