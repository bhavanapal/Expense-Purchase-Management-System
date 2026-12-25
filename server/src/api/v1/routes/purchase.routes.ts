import { Router } from "express";

import * as controller from "../controllers/purchase.controller.js";

import { validate } from "../middlewares/validate-middleware.js";

import {
  createPurchaseSchema,
  updatePurchaseSchema,
  purchasePaymentSchema
} from "../middlewares/validators/purchase.validator.js";

import asyncHandler from "../../../utils/asyncHandler.js";

const router = Router();

router.post(
  "/",
  validate(createPurchaseSchema),
  asyncHandler(controller.createPurchase)
);

router.get(
  "/",
  asyncHandler(controller.getPurchases)
);

// router.get(
//   "/:id",
//   asyncHandler(controller.getPurchase)
// );

// router.put(
//   "/:id",
//   validate(updatePurchaseSchema),
//   asyncHandler(controller.updatePurchase)
// );

// router.delete(
//   "/:id",
//   asyncHandler(controller.deletePurchase)
// );

// router.post(
//   "/:id/payments",
//   validate(purchasePaymentSchema),
//   asyncHandler(controller.recordPurchasePayment)
// );

export default router;










// import { Router } from "express";
// import { protect } from "../middlewares/auth-middleware.js";
// import { authorize } from "../middlewares/authorize-middleware.js";
// import { validate } from "../middlewares/validate-middleware.js";
// import {
//   getPurchases,
//   getPurchase,
//   createPurchase,
//   approvePurchase
// } from "../controllers/purchase.controller.js";
// import { createPurchaseSchema } from "../middlewares/validators/purchase.validator.js";
// import { asyncHandler } from "../../../utils/asyncHandler.js";

// const router = Router();

// router.use(protect);

// router.get("/", asyncHandler(getPurchases));
// router.get("/:id", asyncHandler(getPurchase));

// router.post(
//   "/",
//   authorize("admin", "accountant"),
//   validate(createPurchaseSchema),
//   asyncHandler(createPurchase)
// );

// router.patch(
//   "/:id/approve",
//   authorize("admin", "manager"),
//   asyncHandler(approvePurchase)
// );

// export default router;