import { Router } from "express";

import * as controller from "../controllers/transaction.controller.js";

import { validate } from "../middlewares/validate-middleware.js";

import {
  createTransactionSchema } from "../middlewares/validators/transaction.validate.js";


import asyncHandler from "../../../utils/asyncHandler.js";

const router = Router();

router.post(
  "/",
  validate(createTransactionSchema),
  asyncHandler(controller.createTransaction)
);

router.get(
  "/",
  asyncHandler(controller.getTransactions)
);

// router.get(
//   "/:id",
//   asyncHandler(controller.getTransaction)
// );

export default router;