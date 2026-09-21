import { Router } from "express";
import { dashboardSummary, dashboardAnalytics } from "../controllers/dashboardController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = Router();
router.get("/summary", protectAdmin, dashboardSummary);
router.get("/analytics", protectAdmin, dashboardAnalytics);
export default router;
