import { Response } from "express";
import MaintenanceLog from "../models/MaintenanceLog";
import Vehicle from "../models/Vehicle";
import { AuthRequest } from "../types";
import { recordNotification } from "../services/fleetIntelligence";

function presentMaintenanceLog(log: any) {
  const value = log.toObject ? log.toObject() : log;
  return {
    ...value,
    id: String(value._id || value.id),
    vehicle: value.vehicleId,
  };
}

export async function getAll(req: AuthRequest, res: Response) {
  const logs = await MaintenanceLog.find().populate("vehicleId").sort({ createdAt: -1 });
  res.json(logs.map(presentMaintenanceLog));
}

export async function create(req: AuthRequest, res: Response) {
  try {
    const { vehicleId, description, cost } = req.body;
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });

    const log = await MaintenanceLog.create({ vehicleId, userId: req.user!.userId, description, cost: Number(cost || 0) });
    await Vehicle.findByIdAndUpdate(vehicleId, { status: "IN_SHOP" });
    const created = presentMaintenanceLog(await MaintenanceLog.findById(log._id).populate("vehicleId"));
    await recordNotification({
      category: "MAINTENANCE_DUE",
      title: `${vehicle.name} is in maintenance`,
      message: `${vehicle.name} has been marked in shop for ${description}.`,
      severity: "warning",
      recipientRole: "ADMIN",
      metadata: { maintenanceLogId: String(log._id), vehicleId, description, cost: Number(cost || 0) },
    });
    res.status(201).json(created);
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
    const created = presentMaintenanceLog(await MaintenanceLog.findById(req.params.id).populate("vehicleId"));
    await recordNotification({
      category: "MAINTENANCE_DUE",
      title: `${vehicle?.name || "Vehicle"} maintenance resolved`,
      message: `${vehicle?.name || "Vehicle"} maintenance has been closed and the unit is back in service.`,
      severity: "success",
      recipientRole: "ADMIN",
      metadata: { maintenanceLogId: req.params.id, vehicleId: String(log.vehicleId) },
    });
    res.json(created);
  } catch { res.status(500).json({ error: "Failed to close maintenance" }); }
}
