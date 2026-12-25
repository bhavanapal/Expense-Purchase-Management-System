import type { Request, Response } from "express";
import mongoose from "mongoose";

import Vendor from "../../../models/Vendor.js";
import Purchase from "../../../models/Purchase.js";

import { generateId } from "../../../utils/generateId.js";

// Helper function to get authenticated user ID

const getUserId = (req: Request): mongoose.Types.ObjectId => {
  const userId = req.userId;

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    throw Object.assign(
      new Error("Invalid or missing authenticated user ID"),
      { statusCode: 401 }
    );
  }

  return new mongoose.Types.ObjectId(userId);
};

// CREATE VENDOR

export const createVendor = async (
  req: Request,
  res: Response
) => {
  const userId = getUserId(req);

  const vendor = await Vendor.create({
    ...req.body,
    vendorId: generateId("VEN"),
    user: userId
  });

  res.status(201).json({
    success: true,
    message: "Vendor created successfully",
    data: vendor
  });
};

// GET ALL VENDORS

export const getVendors = async (
  req: Request,
  res: Response
) => {
  const userId = getUserId(req);

  const page = Math.max(
    1,
    Number(req.query.page) || 1
  );

  const limit = Math.min(
    100,
    Math.max(1, Number(req.query.limit) || 10)
  );

  const [vendors, total] = await Promise.all([
    Vendor.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Vendor.countDocuments({ user: userId })
  ]);

  res.status(200).json({
    success: true,
    message: "Vendors fetched successfully",
    data: vendors,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  });
};

// GET SINGLE VENDOR

export const getVendor = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  const userId = getUserId(req);

  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid vendor ID"
    });
  }

  const vendor = await Vendor.findOne({
    _id: id,
    user: userId
  });

  if (!vendor) {
    return res.status(404).json({
      success: false,
      message: "Vendor not found"
    });
  }

  res.status(200).json({
    success: true,
    data: vendor
  });
};

// UPDATE VENDOR

export const updateVendor = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  const userId = getUserId(req);

  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid vendor ID"
    });
  }

  const vendor = await Vendor.findOneAndUpdate(
    {
      _id: id,
      user: userId
    },
    {
      $set: req.body
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!vendor) {
    return res.status(404).json({
      success: false,
      message: "Vendor not found"
    });
  }

  res.status(200).json({
    success: true,
    message: "Vendor updated successfully",
    data: vendor
  });
};

// DELETE VENDOR

export const deleteVendor = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  const userId = getUserId(req);

  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid vendor ID"
    });
  }

  const vendor = await Vendor.findOne({
    _id: id,
    user: userId
  });

  if (!vendor) {
    return res.status(404).json({
      success: false,
      message: "Vendor not found"
    });
  }

  // Check whether vendor has linked purchases

  const linkedPurchase = await Purchase.exists({
    user: userId,
    vendor: vendor._id
  });

  if (linkedPurchase) {
    return res.status(409).json({
      success: false,
      message: "Cannot delete vendor because purchases are linked to this vendor"
    });
  }

  await vendor.deleteOne();

  res.status(200).json({
    success: true,
    message: "Vendor deleted successfully"
  });
};