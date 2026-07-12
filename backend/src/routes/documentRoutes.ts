import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth";
import { createVehicleDocument, deleteVehicleDocument, getVehicleDocuments, updateVehicleDocument } from "../controllers/intelligenceController";

const router = Router();

router.use(authenticate);
router.get("/", getVehicleDocuments);
router.post("/", authorize("FLEET_MANAGER", "SAFETY_OFFICER", "ADMIN"), createVehicleDocument);
router.put("/:id", authorize("FLEET_MANAGER", "SAFETY_OFFICER", "ADMIN"), updateVehicleDocument);
router.delete("/:id", authorize("FLEET_MANAGER", "SAFETY_OFFICER", "ADMIN"), deleteVehicleDocument);

export default router;
