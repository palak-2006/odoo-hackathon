import { Router } from "express";
import { dashboardKPI, dashboardTrips, fuelEfficiency, operationalCost, carbonReport } from "../controllers/reportController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
router.use(authenticate);
router.get("/kpi", dashboardKPI);
router.get("/dashboard-trips", dashboardTrips);
router.get("/fuel-efficiency", authorize("FLEET_MANAGER", "DISPATCHER", "SAFETY_OFFICER", "FINANCIAL_ANALYST", "ADMIN"), fuelEfficiency);
router.get("/operational-cost", authorize("FLEET_MANAGER", "DISPATCHER", "SAFETY_OFFICER", "FINANCIAL_ANALYST", "ADMIN"), operationalCost);
router.get("/carbon", authorize("FLEET_MANAGER", "DISPATCHER", "SAFETY_OFFICER", "FINANCIAL_ANALYST", "ADMIN"), carbonReport);
export default router;
