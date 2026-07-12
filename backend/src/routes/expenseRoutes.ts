import { Router } from "express";
import { getAll, create } from "../controllers/expenseController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
router.use(authenticate);
router.get("/", authorize("FLEET_MANAGER", "DISPATCHER", "FINANCIAL_ANALYST", "ADMIN"), getAll);
router.post("/", authorize("FINANCIAL_ANALYST", "ADMIN"), create);
export default router;
