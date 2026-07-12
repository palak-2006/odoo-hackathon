import { Router } from "express";
import { getAll, getById, create, update, remove } from "../controllers/vehicleController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
router.use(authenticate);
router.get("/", authorize("FLEET_MANAGER", "DISPATCHER", "SAFETY_OFFICER", "FINANCIAL_ANALYST", "ADMIN"), getAll);
router.get("/:id", authorize("FLEET_MANAGER", "DISPATCHER", "SAFETY_OFFICER", "FINANCIAL_ANALYST", "ADMIN"), getById);
router.post("/", authorize("FLEET_MANAGER", "ADMIN"), create);
router.put("/:id", authorize("FLEET_MANAGER", "ADMIN"), update);
router.delete("/:id", authorize("FLEET_MANAGER", "ADMIN"), remove);
export default router;
