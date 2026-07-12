import { Router } from "express";
import { getAll, create } from "../controllers/fuelController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
router.use(authenticate);
router.get("/", authorize("FINANCIAL_ANALYST"), getAll);
router.post("/", authorize("FINANCIAL_ANALYST"), create);
export default router;
