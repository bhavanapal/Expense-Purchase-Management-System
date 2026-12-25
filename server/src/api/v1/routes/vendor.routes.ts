import { Router } from "express";

import * as controller from "../controllers/vendor.controller.js";

import { validate } from "../middlewares/validate-middleware.js";

import {
  createVendorSchema,
  updateVendorSchema
} from "../middlewares/validators/vendor.validator.js";

import asyncHandler from "../../../utils/asyncHandler.js";

const router = Router();

router.post(
  "/",
  validate(createVendorSchema),
  asyncHandler(controller.createVendor)
);

router.get(
  "/",
  asyncHandler(controller.getVendors)
);

// router.get(
//   "/:id",
//   asyncHandler(controller.getVendor)
// );

// router.put(
//   "/:id",
//   validate(updateVendorSchema),
//   asyncHandler(controller.updateVendor)
// );

// router.delete(
//   "/:id",
//   asyncHandler(controller.deleteVendor)
// );

export default router;
















// import { Router } from "express";
// import { protect } from "../middlewares/auth-middleware.js";
// import { authorize } from "../middlewares/authorize-middleware.js";
// import {
//   getVendors,
//   createVendor,
//   updateVendor,
//   deleteVendor
// } from "../controllers/vendor.controller.js";
// import { validate } from "../middlewares/validate-middleware.js";
// import { createVendorSchema } from "../middlewares/validators/vendor.validator.js";
// import { asyncHandler } from "../../../utils/asyncHandler.js";

// const router = Router();

// router.use(protect);

// router.get("/", asyncHandler(getVendors));

// router.post(
//   "/",
//   authorize("admin", "accountant"),
//   validate(createVendorSchema),
//   asyncHandler(createVendor)
// );

// router.put(
//   "/:id",
//   authorize("admin", "accountant"),
//   asyncHandler(updateVendor)
// );

// router.delete(
//   "/:id",
//   authorize("admin"),
//   asyncHandler(deleteVendor)
// );

// export default router;