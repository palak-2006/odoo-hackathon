import { Router } from "express";
import { getAll, getById, create, dispatch, complete, cancelTrip } from "../controllers/tripController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
router.use(authenticate);
router.get("/", authorize("DISPATCHER", "SAFETY_OFFICER"), getAll);
router.get("/:id", authorize("DISPATCHER", "SAFETY_OFFICER"), getById);
router.post("/", authorize("DISPATCHER"), create);
router.put("/:id/dispatch", authorize("DISPATCHER"), dispatch);
router.put("/:id/complete", authorize("DISPATCHER"), complete);
router.put("/:id/cancel", authorize("DISPATCHER"), cancelTrip);
export default router;
