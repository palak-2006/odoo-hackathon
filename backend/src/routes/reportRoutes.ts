import { Router } from "express";
import { dashboardKPI, fuelEfficiency, operationalCost, carbonReport } from "../controllers/reportController";
import { authenticate } from "../middleware/auth";

const router = Router();
router.use(authenticate);
router.get("/kpi", dashboardKPI);
router.get("/fuel-efficiency", fuelEfficiency);
router.get("/operational-cost", operationalCost);
router.get("/carbon", carbonReport);
export default router;
