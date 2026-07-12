import { Response } from "express";
import FuelLog from "../models/FuelLog";
import { AuthRequest } from "../types";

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
    res.status(201).json(log);
  } catch { res.status(500).json({ error: "Failed to log fuel" }); }
}
