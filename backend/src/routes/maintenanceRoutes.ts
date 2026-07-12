import { Router } from "express";
import { getAll, create, closeMaintenance } from "../controllers/maintenanceController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
router.use(authenticate);
router.get("/", authorize("FLEET_MANAGER", "DISPATCHER", "SAFETY_OFFICER", "FINANCIAL_ANALYST", "ADMIN"), getAll);
router.post("/", authorize("FLEET_MANAGER", "ADMIN"), create);
router.put("/:id/close", authorize("FLEET_MANAGER", "ADMIN"), closeMaintenance);
export default router;
