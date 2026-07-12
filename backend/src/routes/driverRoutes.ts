import { Router } from "express";
import { getAll, getById, create, update, remove } from "../controllers/driverController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
router.use(authenticate);
router.get("/", authorize("FLEET_MANAGER", "DISPATCHER", "SAFETY_OFFICER", "ADMIN"), getAll);
router.get("/:id", authorize("FLEET_MANAGER", "DISPATCHER", "SAFETY_OFFICER", "ADMIN"), getById);
router.post("/", authorize("SAFETY_OFFICER", "ADMIN"), create);
router.put("/:id", authorize("SAFETY_OFFICER", "ADMIN"), update);
router.delete("/:id", authorize("SAFETY_OFFICER", "ADMIN"), remove);
export default router;
