import { Router } from "express";

import * as controller from "../controllers/expense.controller.js";

import { validate } from "../middlewares/validate-middleware.js";

import {
  createExpenseSchema,
  updateExpenseSchema
} from "../middlewares/validators/expense.validator.js";

import asyncHandler from "../../../utils/asyncHandler.js";

const router = Router();

router.post(
  "/",
  validate(createExpenseSchema),
  asyncHandler(controller.createExpense)
);

router.get(
  "/",
  asyncHandler(controller.getExpenses)
);

// router.get(
//   "/:id",
//   asyncHandler(controller.getExpense)
// );

// router.put(
//   "/:id",
//   validate(updateExpenseSchema),
//   asyncHandler(controller.updateExpense)
// );

// router.delete(
//   "/:id",
//   asyncHandler(controller.deleteExpense)
// );

export default router;









