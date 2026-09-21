import { Router } from "express";
import {
  generateDashboardReport, generateEnquiriesReport, generateBookingsReport,
  generateClientsReport, generatePaymentsReport, generateSpacesReport,
} from "../controllers/reportController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protectAdmin);
router.get("/dashboard", generateDashboardReport);
router.get("/enquiries", generateEnquiriesReport);
router.get("/bookings", generateBookingsReport);
router.get("/clients", generateClientsReport);
router.get("/payments", generatePaymentsReport);
router.get("/spaces", generateSpacesReport);
export default router;
