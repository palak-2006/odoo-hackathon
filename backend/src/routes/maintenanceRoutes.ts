import { Router } from "express";
import { getAll, create, closeMaintenance } from "../controllers/maintenanceController";
import { authenticate } from "../middleware/auth";

const router = Router();
router.use(authenticate);
router.get("/", getAll);
router.post("/", create);
router.put("/:id/close", closeMaintenance);
export default router;
