import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import User from "../../../models/User.js";
import { ApiError } from "../../../utils/ApiError.js";
import { z } from "zod";

export const getUsers = async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

  const filter: Record<string, unknown> = {};

  if (req.query.role) filter.role = req.query.role;
  if (req.query.status === "active") filter.isActive = true;
  if (req.query.status === "inactive") filter.isActive = false;

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    User.countDocuments(filter)
  ]);

  res.json({
    success: true,
    data: users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
};

export const getUserById = async (
  req: Request,
  res: Response
) => {
  const user = await User.findById(req.params.id).select("-password");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  res.json({
    success: true,
    data: user
  });
};

export const createUser = async (
  req: Request,
  res: Response
) => {
  const schema = z.object({
    name: z.string().min(2).max(100),
    email: z.string().email(),
    password: z.string().min(12),
    role: z.enum([
      "admin",
      "accountant",
      "manager",
      "employee"
    ])
  });

  const parsed = schema.safeParse(req.body);

  if (!parsed.success) {
    throw new ApiError(
      400,
      "Invalid user information",
      parsed.error.flatten()
    );
  }

  const email = parsed.data.email.toLowerCase();

  const existing = await User.findOne({ email });

  if (existing) {
    throw new ApiError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(
    parsed.data.password,
    12
  );

  const user = await User.create({
    ...parsed.data,
    email,
    password: hashedPassword
  });

  res.status(201).json({
    success: true,
    message: "User created successfully",
    data: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    }
  });
};

export const updateUser = async (
  req: Request,
  res: Response
) => {
  const schema = z.object({
    name: z.string().min(2).max(100).optional(),
    email: z.string().email().optional(),
    role: z.enum([
      "admin",
      "accountant",
      "manager",
      "employee"
    ]).optional()
  }).refine(data => Object.keys(data).length > 0);

  const parsed = schema.safeParse(req.body);

  if (!parsed.success) {
    throw new ApiError(400, "Invalid user information");
  }

  if (
    req.params.id === req.user?.id &&
    parsed.data.role !== undefined
  ) {
    throw new ApiError(400, "You cannot change your own role");
  }

  const update = {
    ...parsed.data,
    ...(parsed.data.email
      ? { email: parsed.data.email.toLowerCase() }
      : {})
  };

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: update },
    {
      new: true,
      runValidators: true
    }
  ).select("-password");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  res.json({
    success: true,
    message: "User updated successfully",
    data: user
  });
};

export const updateUserStatus = async (
  req: Request,
  res: Response
) => {
  const schema = z.object({
    isActive: z.boolean()
  });

  const parsed = schema.safeParse(req.body);

  if (!parsed.success) {
    throw new ApiError(400, "Invalid account status");
  }

  if (req.params.id === req.user?.id && !parsed.data.isActive) {
    throw new ApiError(400, "You cannot deactivate your own account");
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: { isActive: parsed.data.isActive } },
    { new: true }
  ).select("-password");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  res.json({
    success: true,
    message: "User status updated",
    data: user
  });
};

export const changePassword = async (
  req: Request,
  res: Response
) => {
  const schema = z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(12)
  });

  const parsed = schema.safeParse(req.body);

  if (!parsed.success) {
    throw new ApiError(400, "Invalid password details");
  }

  const user = await User.findById(req.user!.id).select("+password");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const valid = await bcrypt.compare(
    parsed.data.currentPassword,
    user.password
  );

  if (!valid) {
    throw new ApiError(400, "Current password is incorrect");
  }

  user.password = await bcrypt.hash(parsed.data.newPassword, 12);
  await user.save();

  res.json({
    success: true,
    message: "Password changed successfully"
  });
};
