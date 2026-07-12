import { Response } from "express";
import { AuthRequest } from "../types";
import Notification from "../models/Notification";
import VehicleDocument from "../models/VehicleDocument";
import Vehicle from "../models/Vehicle";
import { calculateVehicleHealth, createEmergencyAlert, getEmergencyAlerts, getRecentNotifications, recommendBestMatch, recordNotification } from "../services/fleetIntelligence";

function presentDocument(doc: any) {
  const value = doc.toObject ? doc.toObject() : doc;
  return {
    ...value,
    id: String(value._id || value.id),
    vehicle: value.vehicleId,
  };
}

function presentNotification(notification: any) {
  const value = notification.toObject ? notification.toObject() : notification;
  return {
    ...value,
    id: String(value._id || value.id),
  };
}

function presentAlert(alert: any) {
  const value = alert.toObject ? alert.toObject() : alert;
  return {
    ...value,
    id: String(value._id || value.id),
  };
}

export async function getNotifications(req: AuthRequest, res: Response) {
  const role = String(req.query.role || req.user?.role || "");
  const notifications = await getRecentNotifications(role, Number(req.query.limit || 8));
  res.json(notifications.map(presentNotification));
}

export async function markNotificationRead(req: AuthRequest, res: Response) {
  const notification = await Notification.findByIdAndUpdate(req.params.id, { readAt: new Date() }, { new: true });
  if (!notification) return res.status(404).json({ error: "Notification not found" });
  res.json(presentNotification(notification));
}

export async function getVehicleHealthScores(_req: AuthRequest, res: Response) {
  const vehicles = await Vehicle.find().sort({ createdAt: -1 });
  const snapshots = await Promise.all(vehicles.map(async vehicle => {
    const health = await calculateVehicleHealth(String(vehicle._id));
    return {
      ...vehicle.toObject(),
      id: String(vehicle._id),
      healthScore: health?.healthScore ?? 0,
      healthLabel: health?.healthLabel ?? "Critical",
      healthComponents: health?.components || {},
      healthSignals: health?.signals || {},
    };
  }));
  res.json(snapshots);
}

export async function recommendBestMatchHandler(req: AuthRequest, res: Response) {
  const { cargoWeight, pickupLocation } = req.body;
  const result = await recommendBestMatch({ cargoWeight, pickupLocation });
  res.json(result);
}

export async function sendSOS(req: AuthRequest, res: Response) {
  const { driverName, vehicleId, tripId, latitude, longitude, locationLabel, message } = req.body;
  const alert = await createEmergencyAlert({
    driverName,
    vehicleId,
    tripId,
    latitude: latitude !== undefined ? Number(latitude) : undefined,
    longitude: longitude !== undefined ? Number(longitude) : undefined,
    locationLabel,
    message: message || "Emergency SOS triggered",
    createdBy: req.user?.userId ? String(req.user.userId) : undefined,
  });
  res.status(201).json(presentAlert(alert));
}

export async function listSOS(req: AuthRequest, res: Response) {
  res.json((await getEmergencyAlerts()).map(presentAlert));
}

export async function getVehicleDocuments(req: AuthRequest, res: Response) {
  const vehicleId = String(req.query.vehicleId || "");
  const documents = vehicleId ? await VehicleDocument.find({ vehicleId }).populate("vehicleId").sort({ createdAt: -1 }) : await VehicleDocument.find().populate("vehicleId").sort({ createdAt: -1 });
  res.json(documents.map(presentDocument));
}

export async function createVehicleDocument(req: AuthRequest, res: Response) {
  try {
    const { vehicleId, documentType, fileName, mimeType, contentBase64, expiryDate, notes } = req.body;
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });
    const doc = await VehicleDocument.create({
      vehicleId,
      documentType,
      fileName,
      mimeType,
      contentBase64,
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      notes,
      uploadedBy: req.user?.userId,
    });
    res.status(201).json(presentDocument(await VehicleDocument.findById(doc._id).populate("vehicleId")));
  } catch {
    res.status(500).json({ error: "Failed to create document" });
  }
}

export async function updateVehicleDocument(req: AuthRequest, res: Response) {
  try {
    const doc = await VehicleDocument.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate("vehicleId");
    if (!doc) return res.status(404).json({ error: "Document not found" });
    res.json(presentDocument(doc));
  } catch {
    res.status(500).json({ error: "Failed to update document" });
  }
}

export async function deleteVehicleDocument(req: AuthRequest, res: Response) {
  try {
    await VehicleDocument.findByIdAndDelete(req.params.id);
    res.json({ message: "Document deleted" });
  } catch {
    res.status(500).json({ error: "Failed to delete document" });
  }
}
