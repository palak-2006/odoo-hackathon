import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth";
import {
  createVehicleDocument,
  deleteVehicleDocument,
  getNotifications,
  getVehicleDocuments,
  getVehicleHealthScores,
  listSOS,
  markNotificationRead,
  recommendBestMatchHandler,
  sendSOS,
  updateVehicleDocument,
} from "../controllers/intelligenceController";

const router = Router();

router.use(authenticate);

router.get("/notifications", getNotifications);
router.patch("/notifications/:id/read", markNotificationRead);
router.get("/vehicle-health", authorize("FLEET_MANAGER", "DISPATCHER", "SAFETY_OFFICER", "FINANCIAL_ANALYST", "ADMIN"), getVehicleHealthScores);
router.post("/best-match", authorize("DISPATCHER", "ADMIN"), recommendBestMatchHandler);
router.post("/sos", sendSOS);
router.get("/sos", authorize("FLEET_MANAGER", "SAFETY_OFFICER", "ADMIN"), listSOS);
router.get("/documents", getVehicleDocuments);
router.post("/documents", authorize("FLEET_MANAGER", "SAFETY_OFFICER", "ADMIN"), createVehicleDocument);
router.put("/documents/:id", authorize("FLEET_MANAGER", "SAFETY_OFFICER", "ADMIN"), updateVehicleDocument);
router.delete("/documents/:id", authorize("FLEET_MANAGER", "SAFETY_OFFICER", "ADMIN"), deleteVehicleDocument);

export default router;
