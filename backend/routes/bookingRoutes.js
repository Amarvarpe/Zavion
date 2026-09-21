import { Router } from "express";
import { listBookings, createBooking, updateBooking } from "../controllers/bookingController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protectAdmin);
router.get("/", listBookings);
router.post("/", createBooking);
router.patch("/:id", updateBooking);
export default router;
