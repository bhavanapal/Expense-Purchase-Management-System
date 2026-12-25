import type { Request, Response } from "express";

import {
  getDashboardStats
} from "../../../services/dashboard.service.js";

export const getDashboardStatsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {

    // Get logged-in user ID from authentication middleware
    const userId =
      (req as any).user?.id ||
      (req as any).user?._id ||
      (req as any).userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Unauthorized. User ID not found."
      });
      return;
    }

    const dashboardData = await getDashboardStats(userId.toString());

    res.status(200).json({
      success: true,
      message: "Dashboard data fetched successfully",
      data: dashboardData
    });

  } catch (error: unknown) {

    console.error("Dashboard Controller Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard data",
      error:
        process.env.NODE_ENV === "development" &&
        error instanceof Error
          ? error.message
          : undefined
    });

  }
};