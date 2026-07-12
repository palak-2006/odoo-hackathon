import { Router } from "express";
import { getAll, getById, create, update, remove } from "../controllers/vehicleController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
router.use(authenticate);
router.get("/", authorize("FLEET_MANAGER", "DISPATCHER", "FINANCIAL_ANALYST"), getAll);
router.get("/:id", authorize("FLEET_MANAGER", "DISPATCHER", "FINANCIAL_ANALYST"), getById);
router.post("/", authorize("FLEET_MANAGER"), create);
router.put("/:id", authorize("FLEET_MANAGER"), update);
router.delete("/:id", authorize("FLEET_MANAGER"), remove);
export default router;
