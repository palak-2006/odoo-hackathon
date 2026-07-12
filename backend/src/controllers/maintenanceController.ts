import { Response } from "express";
import MaintenanceLog from "../models/MaintenanceLog";
import Vehicle from "../models/Vehicle";
import { AuthRequest } from "../types";

export async function getAll(req: AuthRequest, res: Response) {
  const logs = await MaintenanceLog.find().populate("vehicleId").sort({ createdAt: -1 });
  res.json(logs);
}

export async function create(req: AuthRequest, res: Response) {
  try {
    const { vehicleId, description, cost } = req.body;
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });

    const log = await MaintenanceLog.create({ vehicleId, userId: req.user!.userId, description, cost: Number(cost || 0) });
    await Vehicle.findByIdAndUpdate(vehicleId, { status: "IN_SHOP" });
    res.status(201).json(log);
  } catch { res.status(500).json({ error: "Failed to create maintenance log" }); }
}

export async function closeMaintenance(req: AuthRequest, res: Response) {
  try {
    const log = await MaintenanceLog.findById(req.params.id);
    if (!log) return res.status(404).json({ error: "Maintenance log not found" });

    await MaintenanceLog.findByIdAndUpdate(req.params.id, { status: "RESOLVED" });
    const vehicle = await Vehicle.findById(log.vehicleId);
    if (vehicle && vehicle.status !== "RETIRED") {
      await Vehicle.findByIdAndUpdate(log.vehicleId, { status: "AVAILABLE" });
    }
    res.json({ message: "Maintenance closed" });
  } catch { res.status(500).json({ error: "Failed to close maintenance" }); }
}
