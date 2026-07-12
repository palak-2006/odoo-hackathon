import { Router } from "express";
import { getAll, getById, create, dispatch, complete, cancelTrip } from "../controllers/tripController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
router.use(authenticate);
router.get("/", authorize("FLEET_MANAGER", "DISPATCHER", "SAFETY_OFFICER", "FINANCIAL_ANALYST"), getAll);
router.get("/:id", authorize("FLEET_MANAGER", "DISPATCHER", "SAFETY_OFFICER", "FINANCIAL_ANALYST"), getById);
router.post("/", authorize("DISPATCHER"), create);
router.put("/:id/dispatch", authorize("DISPATCHER"), dispatch);
router.put("/:id/complete", authorize("DISPATCHER"), complete);
router.put("/:id/cancel", authorize("DISPATCHER"), cancelTrip);
export default router;
