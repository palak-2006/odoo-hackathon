import { Response } from "express";
import Vehicle from "../models/Vehicle";
import { AuthRequest } from "../types";
import { calculateVehicleHealth } from "../services/fleetIntelligence";

async function presentVehicle(vehicle: any) {
  const value = vehicle.toObject ? vehicle.toObject() : vehicle;
  const health = await calculateVehicleHealth(String(value._id));
  return {
    ...value,
    id: String(value._id || value.id),
    healthScore: health?.healthScore ?? 0,
    healthLabel: health?.healthLabel ?? "Critical",
    healthComponents: health?.components || {},
    healthSignals: health?.signals || {},
  };
}

export async function getAll(req: AuthRequest, res: Response) {
  const vehicles = await Vehicle.find().sort({ createdAt: -1 });
  res.json(await Promise.all(vehicles.map(presentVehicle)));
}

export async function getById(req: AuthRequest, res: Response) {
  const vehicle = await Vehicle.findById(req.params.id);
  if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });
  res.json(await presentVehicle(vehicle));
}

export async function create(req: AuthRequest, res: Response) {
  try {
    const { registrationNo, name, type, maxLoadCapacity, odometer, acquisitionCost, purchaseDate } = req.body;
    const exists = await Vehicle.findOne({ registrationNo });
    if (exists) return res.status(400).json({ error: "Registration number already exists" });

    const vehicle = await Vehicle.create({ registrationNo, name, type, maxLoadCapacity: Number(maxLoadCapacity), odometer: Number(odometer || 0), acquisitionCost: Number(acquisitionCost || 0), purchaseDate: purchaseDate ? new Date(purchaseDate) : undefined });
    res.status(201).json(await presentVehicle(vehicle));
  } catch { res.status(500).json({ error: "Failed to create vehicle" }); }
}

export async function update(req: AuthRequest, res: Response) {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });
    res.json(await presentVehicle(vehicle));
  } catch { res.status(500).json({ error: "Failed to update vehicle" }); }
}

export async function remove(req: AuthRequest, res: Response) {
  try {
    await Vehicle.findByIdAndDelete(req.params.id);
    res.json({ message: "Vehicle deleted" });
  } catch { res.status(500).json({ error: "Failed to delete vehicle" }); }
}
