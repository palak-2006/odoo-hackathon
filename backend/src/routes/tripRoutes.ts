import { Router } from "express";
import { getAll, getById, create, dispatch, complete, cancelTrip } from "../controllers/tripController";
import { authenticate } from "../middleware/auth";

const router = Router();
router.use(authenticate);
router.get("/", getAll);
router.get("/:id", getById);
router.post("/", create);
router.put("/:id/dispatch", dispatch);
router.put("/:id/complete", complete);
router.put("/:id/cancel", cancelTrip);
export default router;
