import { Response } from "express";
import Vehicle from "../models/Vehicle";
import { AuthRequest } from "../types";

export async function getAll(req: AuthRequest, res: Response) {
  const vehicles = await Vehicle.find().sort({ createdAt: -1 });
  res.json(vehicles);
}

export async function getById(req: AuthRequest, res: Response) {
  const vehicle = await Vehicle.findById(req.params.id);
  if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });
  res.json(vehicle);
}

export async function create(req: AuthRequest, res: Response) {
  try {
    const { registrationNo, name, type, maxLoadCapacity, odometer, acquisitionCost, purchaseDate } = req.body;
    const exists = await Vehicle.findOne({ registrationNo });
    if (exists) return res.status(400).json({ error: "Registration number already exists" });

    const vehicle = await Vehicle.create({ registrationNo, name, type, maxLoadCapacity: Number(maxLoadCapacity), odometer: Number(odometer || 0), acquisitionCost: Number(acquisitionCost || 0), purchaseDate: purchaseDate ? new Date(purchaseDate) : undefined });
    res.status(201).json(vehicle);
  } catch { res.status(500).json({ error: "Failed to create vehicle" }); }
}

export async function update(req: AuthRequest, res: Response) {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });
    res.json(vehicle);
  } catch { res.status(500).json({ error: "Failed to update vehicle" }); }
}

export async function remove(req: AuthRequest, res: Response) {
  try {
    await Vehicle.findByIdAndDelete(req.params.id);
    res.json({ message: "Vehicle deleted" });
  } catch { res.status(500).json({ error: "Failed to delete vehicle" }); }
}
