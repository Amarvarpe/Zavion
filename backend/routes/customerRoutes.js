import { Router } from "express";
import { listCustomers, createCustomer, updateCustomer } from "../controllers/customerController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protectAdmin);
router.get("/", listCustomers);
router.post("/", createCustomer);
router.patch("/:id", updateCustomer);
export default router;
