import { Router } from "express";
import { getAll, getById, create, update, remove } from "../controllers/driverController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
router.use(authenticate);
router.get("/", authorize("FLEET_MANAGER", "SAFETY_OFFICER"), getAll);
router.get("/:id", authorize("FLEET_MANAGER", "SAFETY_OFFICER"), getById);
router.post("/", authorize("FLEET_MANAGER", "SAFETY_OFFICER"), create);
router.put("/:id", authorize("FLEET_MANAGER", "SAFETY_OFFICER"), update);
router.delete("/:id", authorize("FLEET_MANAGER"), remove);
export default router;
