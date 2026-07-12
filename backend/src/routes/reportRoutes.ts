import { Router } from "express";
import { dashboardKPI, fuelEfficiency, operationalCost, carbonReport } from "../controllers/reportController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
router.use(authenticate);
router.get("/kpi", dashboardKPI);
router.get("/fuel-efficiency", authorize("FLEET_MANAGER", "FINANCIAL_ANALYST"), fuelEfficiency);
router.get("/operational-cost", authorize("FLEET_MANAGER", "FINANCIAL_ANALYST"), operationalCost);
router.get("/carbon", authorize("FLEET_MANAGER", "FINANCIAL_ANALYST"), carbonReport);
export default router;
