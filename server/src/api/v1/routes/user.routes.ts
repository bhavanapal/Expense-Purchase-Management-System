
import { Router } from "express";

import { authenticate } from "../middlewares/auth-middleware.js";
// import { authorize } from "../middlewares/authorize-middleware.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserStatus,
  changePassword
} from "../controllers/user.controller.js";

const router = Router();

router.use(authenticate);

router.get(
  "/",
  // authorize("admin"),
  asyncHandler(getUsers)
);

router.get(
  "/:id",
  // authorize("admin"),
  asyncHandler(getUserById)
);

router.post(
  "/",
  // authorize("admin"),
  asyncHandler(createUser)
);

router.put(
  "/:id",
  // authorize("admin"),
  asyncHandler(updateUser)
);

router.patch(
  "/:id/status",
  // authorize("admin"),
  asyncHandler(updateUserStatus)
);

router.patch(
  "/change-password",
  asyncHandler(changePassword)
);

export default router;
