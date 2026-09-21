import { Router } from "express";
import { listPayments, createPayment, updatePayment } from "../controllers/paymentController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protectAdmin);
router.get("/", listPayments);
router.post("/", createPayment);
router.patch("/:id", updatePayment);
export default router;
