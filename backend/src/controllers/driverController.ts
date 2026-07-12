import { Response } from "express";
import Driver from "../models/Driver";
import { AuthRequest } from "../types";

export async function getAll(req: AuthRequest, res: Response) {
  const drivers = await Driver.find().sort({ createdAt: -1 });
  res.json(drivers);
}

export async function getById(req: AuthRequest, res: Response) {
  const driver = await Driver.findById(req.params.id);
  if (!driver) return res.status(404).json({ error: "Driver not found" });
  res.json(driver);
}

export async function create(req: AuthRequest, res: Response) {
  try {
    const { name, licenseNumber, licenseCategory, licenseExpiry, contactNumber, emergencyContact, safetyScore, tripCompletionRate } = req.body;
    const exists = await Driver.findOne({ licenseNumber });
    if (exists) return res.status(400).json({ error: "License number already exists" });

    const driver = await Driver.create({ name, licenseNumber, licenseCategory, licenseExpiry: new Date(licenseExpiry), contactNumber, emergencyContact, safetyScore: Number(safetyScore || 100), tripCompletionRate: Number(tripCompletionRate || 100) });
    res.status(201).json(driver);
  } catch { res.status(500).json({ error: "Failed to create driver" }); }
}

export async function update(req: AuthRequest, res: Response) {
  try {
    const data = { ...req.body };
    if (data.licenseExpiry) data.licenseExpiry = new Date(data.licenseExpiry);
    const driver = await Driver.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!driver) return res.status(404).json({ error: "Driver not found" });
    res.json(driver);
  } catch { res.status(500).json({ error: "Failed to update driver" }); }
}

export async function remove(req: AuthRequest, res: Response) {
  try {
    await Driver.findByIdAndDelete(req.params.id);
    res.json({ message: "Driver deleted" });
  } catch { res.status(500).json({ error: "Failed to delete driver" }); }
}
