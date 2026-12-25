import { Router } from "express";

import {
  getDashboardStatsController
} from "../controllers/dashboard.controller.js";

const router = Router();

router.get("/", getDashboardStatsController);

export default router;
