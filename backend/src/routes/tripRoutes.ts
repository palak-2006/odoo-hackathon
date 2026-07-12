import { Router } from "express";
import { getAll, getById, create, dispatch, complete, cancelTrip } from "../controllers/tripController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
router.use(authenticate);
router.get("/", authorize("FLEET_MANAGER", "DISPATCHER", "SAFETY_OFFICER", "ADMIN"), getAll);
router.get("/:id", authorize("FLEET_MANAGER", "DISPATCHER", "SAFETY_OFFICER", "ADMIN"), getById);
router.post("/", authorize("DISPATCHER", "ADMIN"), create);
router.put("/:id/dispatch", authorize("DISPATCHER", "ADMIN"), dispatch);
router.put("/:id/complete", authorize("DISPATCHER", "ADMIN"), complete);
router.put("/:id/cancel", authorize("DISPATCHER", "ADMIN"), cancelTrip);
export default router;
