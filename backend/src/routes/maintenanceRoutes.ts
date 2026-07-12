import { Router } from "express";
import { getAll, create, closeMaintenance } from "../controllers/maintenanceController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
router.use(authenticate);
// Maintenance is intentionally outside the supplied RBAC matrix.
router.get("/", authorize("_DISABLED_"), getAll);
router.post("/", authorize("_DISABLED_"), create);
router.put("/:id/close", authorize("_DISABLED_"), closeMaintenance);
export default router;
