import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../../../models/User.js";

export const register = async (
  req: Request,
  res: Response
) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({
    email: email.toLowerCase()
  });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "Email already registered"
    });
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password: hashedPassword
  });

  res.status(201).json({
    success: true,
    message: "Registration successful",
    user: {
      id: user._id,
      name: user.name,
      email: user.email
    }
  });
};

export const login = async (
  req: Request,
  res: Response
) => {
  const { email, password } = req.body;

  const user = await User.findOne({
    email: email.toLowerCase()
  }).select("+password");

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password"
    });
  }

  const secret = process.env.JWT_ACCESS_SECRET;

  if (!secret) {
    throw new Error("JWT_ACCESS_SECRET is not configured");
  }

  const token = jwt.sign(
    { userId: user._id.toString() },
  //   {
  //   id: user._id,
  //   email: user.email
  // },
    secret,
    {
      expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN || "7d") as any
    }
  );

  res.json({
    success: true,
    message: "Login successful",
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email
    }
  });
};