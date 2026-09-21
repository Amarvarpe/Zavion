import { Router } from "express";
import { createEnquiry, listEnquiries, updateEnquiry } from "../controllers/enquiryController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = Router();
router.post("/", createEnquiry); // public: contact form + admin manual-entry both use this
router.get("/", protectAdmin, listEnquiries);
router.patch("/:id", protectAdmin, updateEnquiry);
export default router;
