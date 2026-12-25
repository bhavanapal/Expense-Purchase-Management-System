import { Router } from "express";

// Import individual routes
import authRoutes from "./routes/auth.routes.js";
import expenseRoutes from "./routes/expense.routes.js";
import purchaseRoutes from "./routes/purchase.routes.js";
import vendorRoutes from "./routes/vendor.routes.js";
import transactionRoutes from "./routes/transaction.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";

import { authenticate } from "./middlewares/auth-middleware.js";

const router = Router();

// Public routes
router.use("/auth", authRoutes);

// Protected routes
router.use(authenticate);

router.use("/expenses", expenseRoutes);

router.use("/purchases", purchaseRoutes);

router.use("/vendors", vendorRoutes);

router.use("/transactions", transactionRoutes);

router.use("/dashboard", dashboardRoutes);

export default router;






// import { Router } from "express";

// import authRoutes from "./routes/auth.routes.js";
// import userRoutes from "./routes/user.routes.js";
// import vendorRoutes from "./routes/vendor.routes.js";
// import expenseRoutes from "./routes/expense.routes.js";
// import purchaseRoutes from "./routes/purchase.routes.js";
// import transactions from "./routes/transaction.routes.js";
// import dashboardRoutes from "./routes/dashboard.routes.js";
// import reportRoutes from "./routes/report.routes.js";

// const router = Router();

// router.use("/auth", authRoutes);
// router.use("/users", userRoutes);
// router.use("/vendors", vendorRoutes);
// router.use("/expenses", expenseRoutes);
// router.use("/purchases", purchaseRoutes);
// router.use("/transactions", transactionRoutes);
// router.use("/dashboard", dashboardRoutes);
// router.use("/reports", reportRoutes);

// export default router;