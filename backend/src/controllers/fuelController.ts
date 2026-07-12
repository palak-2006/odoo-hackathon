import { Response } from "express";
import FuelLog from "../models/FuelLog";
import { AuthRequest } from "../types";
import { recordNotification } from "../services/fleetIntelligence";

function presentFuelLog(log: any) {
  const value = log.toObject ? log.toObject() : log;
  return {
    ...value,
    id: String(value._id || value.id),
    vehicle: value.vehicleId,
  };
}

export async function getAll(req: AuthRequest, res: Response) {
  const logs = await FuelLog.find().populate("vehicleId").sort({ date: -1 });
  res.json(logs.map(presentFuelLog));
}

export async function create(req: AuthRequest, res: Response) {
  try {
    const { vehicleId, liters, cost, date } = req.body;
    const log = await FuelLog.create({ vehicleId, userId: req.user!.userId, liters: Number(liters), cost: Number(cost), date: new Date(date || new Date()) });
    const created = presentFuelLog(await FuelLog.findById(log._id).populate("vehicleId"));
    if (Number(liters) <= 120) {
      await recordNotification({
        category: "LOW_FUEL",
        title: "Low fuel usage detected",
        message: `Vehicle ${(created as any)?.vehicle?.name || "fleet vehicle"} logged a low fuel refill of ${liters} L.`,
        severity: "warning",
        recipientRole: "ADMIN",
        metadata: { fuelLogId: String(log._id), vehicleId, liters: Number(liters), cost: Number(cost) },
      });
    }
    res.status(201).json(created);
  } catch { res.status(500).json({ error: "Failed to log fuel" }); }
}
