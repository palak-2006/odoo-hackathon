import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth";
import { getVehicleHealthScores } from "../controllers/intelligenceController";

const router = Router();

router.use(authenticate);
router.get("/", authorize("FLEET_MANAGER", "DISPATCHER", "SAFETY_OFFICER", "FINANCIAL_ANALYST", "ADMIN"), getVehicleHealthScores);

export default router;
