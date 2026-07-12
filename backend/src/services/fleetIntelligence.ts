import nodemailer from "nodemailer";
import User from "../models/User";
import Vehicle from "../models/Vehicle";
import Driver from "../models/Driver";
import Trip from "../models/Trip";
import FuelLog from "../models/FuelLog";
import MaintenanceLog from "../models/MaintenanceLog";
import Notification from "../models/Notification";
import EmergencyAlert from "../models/EmergencyAlert";
import VehicleDocument from "../models/VehicleDocument";

type AnyDoc = any;

const dayMs = 24 * 60 * 60 * 1000;
const licenseReminderWindowDays = [30, 14, 7, 3, 1];
const documentReminderWindowDays = [30, 14, 7, 3, 1];

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function toObject(doc: AnyDoc) {
  return doc?.toObject ? doc.toObject() : doc;
}

function safeDate(value?: Date | string | null) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}

function scoreAge(purchaseDate?: Date | null) {
  if (!purchaseDate) return 72;
  const years = Math.max(0, (Date.now() - purchaseDate.getTime()) / (365.25 * dayMs));
  return clamp(100 - years * 10);
}

function scoreMaintenance(lastMaintenance?: Date | null, activeIssues = 0) {
  const ageDays = lastMaintenance ? (Date.now() - lastMaintenance.getTime()) / dayMs : 999;
  const recency = clamp(100 - ageDays * 0.6);
  const issuePenalty = activeIssues * 22;
  return clamp(recency - issuePenalty);
}

function scoreFuel(efficiency = 0) {
  if (!efficiency) return 64;
  return clamp((efficiency / 4.5) * 100);
}

function scoreDriverBehavior(safetyScore = 0, tripCompletionRate = 0) {
  return clamp(safetyScore * 0.65 + tripCompletionRate * 0.35);
}

function healthLabel(score: number) {
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 50) return "Watch";
  return "Critical";
}

export async function recordNotification(input: {
  category: string;
  title: string;
  message: string;
  severity?: "info" | "warning" | "critical" | "success";
  recipientRole?: string;
  metadata?: Record<string, any>;
}) {
  return Notification.create({
    category: input.category,
    title: input.title,
    message: input.message,
    severity: input.severity || "info",
    recipientRole: input.recipientRole,
    metadata: input.metadata || {},
  });
}

function buildTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendReminderEmail(subject: string, text: string) {
  const transporter = buildTransport();
  const adminEmail = process.env.ALERT_EMAIL_TO;
  if (!transporter || !adminEmail) {
    console.info(`[email] ${subject}: ${text}`);
    return;
  }
  await transporter.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: adminEmail, subject, text });
}

export async function calculateVehicleHealth(vehicleId: string) {
  const [vehicle, maintLogs, trips, fuelLogs, drivers] = await Promise.all([
    Vehicle.findById(vehicleId),
    MaintenanceLog.find({ vehicleId }).sort({ date: -1 }),
    Trip.find({ vehicleId, status: "COMPLETED" }).populate("driverId").sort({ updatedAt: -1 }),
    FuelLog.find({ vehicleId }).sort({ date: -1 }),
    Trip.find({ vehicleId, status: "COMPLETED" }).populate("driverId"),
  ]);

  if (!vehicle) return null;

  const purchaseDate = safeDate((vehicle as any).purchaseDate);
  const lastMaintenance = maintLogs[0]?.date ? safeDate(maintLogs[0].date) : null;
  const activeIssues = maintLogs.filter(log => log.status === "ACTIVE").length;

  const averageEfficiency = trips.length
    ? trips.reduce((sum, trip) => sum + (((trip.actualDistance || 0) / Math.max(1, trip.fuelConsumed || 0)) || 0), 0) / trips.length
    : 0;

  const driverScores = drivers.length
    ? drivers.reduce((sum, trip: any) => {
        const driver = toObject(trip.driverId);
        return sum + ((driver?.safetyScore || 0) * 0.65 + (driver?.tripCompletionRate || 0) * 0.35);
      }, 0) / drivers.length
    : 72;

  const ageScore = scoreAge(purchaseDate);
  const maintenanceScore = scoreMaintenance(lastMaintenance, activeIssues);
  const fuelScore = scoreFuel(averageEfficiency);
  const behaviorScore = clamp(driverScores);
  const healthScore = clamp(ageScore * 0.22 + maintenanceScore * 0.33 + fuelScore * 0.2 + behaviorScore * 0.25);

  return {
    id: String(vehicle._id),
    healthScore,
    healthLabel: healthLabel(healthScore),
    components: {
      age: ageScore,
      maintenance: maintenanceScore,
      fuelEfficiency: fuelScore,
      driverBehavior: behaviorScore,
    },
    signals: {
      lastMaintenanceAt: lastMaintenance,
      activeIssues,
      averageEfficiency: round(averageEfficiency),
    },
  };
}

async function scoreVehicleCandidate(vehicle: AnyDoc, cargoWeight = 0, pickupLocation = "") {
  const v = toObject(vehicle);
  const health = (await calculateVehicleHealth(String(v._id))) || {
    healthScore: 70,
    components: { age: 70, maintenance: 70, fuelEfficiency: 70, driverBehavior: 70 },
    signals: { lastMaintenanceAt: null, activeIssues: 0, averageEfficiency: 0 },
  };
  const capacityFit = cargoWeight > v.maxLoadCapacity ? 0 : clamp(100 - (cargoWeight / Math.max(v.maxLoadCapacity, 1)) * 35);
  const routeHint = (pickupLocation || "").toLowerCase();
  const recentTrip = await Trip.findOne({ vehicleId: v._id, status: "COMPLETED" }).sort({ updatedAt: -1 });
  const recentRoute = `${recentTrip?.source || ""} ${recentTrip?.destination || ""}`.toLowerCase();
  let proximity = 58;
  if (routeHint && recentRoute) {
    const pickupTokens = routeHint.split(/[,\s-]+/).filter(Boolean);
    proximity = pickupTokens.some(token => recentRoute.includes(token)) ? 92 : 54;
  }

  const score = clamp(capacityFit * 0.35 + health.healthScore * 0.4 + proximity * 0.25);
  return {
    id: String(v._id),
    vehicle: v,
    healthScore: health.healthScore,
    score,
    capacityFit,
    proximity,
    signals: health.signals,
  };
}

async function scoreDriverCandidate(driver: AnyDoc, pickupLocation = "") {
  const d = toObject(driver);
  const expiry = safeDate(d.licenseExpiry);
  const daysToExpiry = expiry ? Math.ceil((expiry.getTime() - Date.now()) / dayMs) : -1;
  const licenseValidity = expiry ? clamp(daysToExpiry < 0 ? 0 : 100 - Math.max(0, 100 - daysToExpiry * 3)) : 0;
  const behavior = clamp((d.safetyScore || 0) * 0.7 + (d.tripCompletionRate || 0) * 0.3);
  const routeHint = pickupLocation.toLowerCase();
  const proximity = routeHint && d.contactNumber ? 72 : 55;
  const score = clamp(behavior * 0.55 + licenseValidity * 0.3 + proximity * 0.15);
  return {
    id: String(d._id),
    driver: d,
    score,
    behavior,
    licenseValidity,
    proximity,
    daysToExpiry,
  };
}

export async function recommendBestMatch(input: { cargoWeight?: number; pickupLocation?: string }) {
  const pickupLocation = (input.pickupLocation || "").trim();
  const cargoWeight = Number(input.cargoWeight || 0);
  const [vehicles, drivers] = await Promise.all([
    Vehicle.find({ status: "AVAILABLE" }),
    Driver.find({ status: "AVAILABLE" }),
  ]);

  const vehicleScores = await Promise.all(vehicles.map(vehicle => scoreVehicleCandidate(vehicle, cargoWeight, pickupLocation)));
  const driverScores = await Promise.all(drivers.map(driver => scoreDriverCandidate(driver, pickupLocation)));

  const eligibleVehicles = vehicleScores.filter(item => item.capacityFit > 0);

  const matches = eligibleVehicles.flatMap(vehicle => driverScores.map(driver => {
    const pairScore = clamp(vehicle.score * 0.45 + driver.score * 0.35 + vehicle.proximity * 0.1 + driver.proximity * 0.1);
    return {
      score: pairScore,
      vehicleId: vehicle.id,
      driverId: driver.id,
      vehicle: vehicle.vehicle,
      driver: driver.driver,
      healthScore: vehicle.healthScore,
      capacityFit: vehicle.capacityFit,
      driverBehavior: driver.behavior,
      licenseValidity: driver.licenseValidity,
      proximity: vehicle.proximity,
      driverProximity: driver.proximity,
    };
  })).sort((a, b) => b.score - a.score);

  return {
    pickupLocation,
    cargoWeight,
    suggested: matches[0] || null,
    alternatives: matches.slice(1, 4),
  };
}

export async function scanLicenseExpiries() {
  const safetyOfficer = await User.findOne({ role: "SAFETY_OFFICER" });
  if (!safetyOfficer) return [];

  const drivers = await Driver.find();
  const created = [];
  for (const driver of drivers) {
    const expiry = safeDate(driver.licenseExpiry);
    if (!expiry) continue;
    const daysRemaining = Math.ceil((expiry.getTime() - Date.now()) / dayMs);
    if (!licenseReminderWindowDays.includes(daysRemaining)) continue;

    const duplicate = await Notification.exists({
      category: "LICENSE_EXPIRY",
      "metadata.driverId": String(driver._id),
      "metadata.daysRemaining": daysRemaining,
    });
    if (duplicate) continue;

    const alert = await recordNotification({
      category: "LICENSE_EXPIRY",
      title: `License expiring for ${driver.name}`,
      message: `${driver.name}'s license expires in ${daysRemaining} day${daysRemaining === 1 ? "" : "s"}.`,
      severity: daysRemaining <= 7 ? "critical" : "warning",
      recipientRole: "SAFETY_OFFICER",
      metadata: { driverId: String(driver._id), driverName: driver.name, licenseNumber: driver.licenseNumber, daysRemaining },
    });
    created.push(alert);
    await sendReminderEmail(
      `TransitOps: license reminder for ${driver.name}`,
      `${driver.name} (license ${driver.licenseNumber}) expires in ${daysRemaining} day${daysRemaining === 1 ? "" : "s"}.`
    );
  }

  return created;
}

export async function scanDocumentExpiries() {
  const docs = await VehicleDocument.find();
  const created = [];
  for (const doc of docs) {
    const expiry = safeDate(doc.expiryDate);
    if (!expiry) continue;
    const daysRemaining = Math.ceil((expiry.getTime() - Date.now()) / dayMs);
    if (!documentReminderWindowDays.includes(daysRemaining)) continue;

    const duplicate = await Notification.exists({
      category: "DOCUMENT_EXPIRY",
      "metadata.documentId": String(doc._id),
      "metadata.daysRemaining": daysRemaining,
    });
    if (duplicate) continue;

    const alert = await recordNotification({
      category: "DOCUMENT_EXPIRY",
      title: `Document expiring soon`,
      message: `${doc.documentType} for vehicle document ${doc.fileName} expires in ${daysRemaining} day${daysRemaining === 1 ? "" : "s"}.`,
      severity: daysRemaining <= 7 ? "critical" : "warning",
      recipientRole: "ADMIN",
      metadata: { documentId: String(doc._id), daysRemaining, documentType: doc.documentType, fileName: doc.fileName },
    });
    created.push(alert);
  }
  return created;
}

export async function startFleetWatchers() {
  await Promise.all([scanLicenseExpiries(), scanDocumentExpiries()]);
  const interval = 6 * 60 * 60 * 1000;
  setInterval(() => {
    scanLicenseExpiries().catch(err => console.error("license scan failed", err));
    scanDocumentExpiries().catch(err => console.error("document scan failed", err));
  }, interval);
}

export async function getRecentNotifications(role?: string, limit = 8) {
  const query = role ? { $or: [{ recipientRole: role }, { recipientRole: { $exists: false } }, { recipientRole: null }] } : {};
  return Notification.find(query).sort({ createdAt: -1 }).limit(limit);
}

export async function createEmergencyAlert(input: {
  driverName?: string;
  vehicleId?: string;
  tripId?: string;
  latitude?: number;
  longitude?: number;
  locationLabel?: string;
  message: string;
  createdBy?: string;
}) {
  // A trip is the source of truth for the driver assigned to an SOS. Do not
  // trust a display name supplied by the client when we can resolve the trip.
  const trip = input.tripId ? await Trip.findById(input.tripId).populate("driverId") : null;
  const assignedDriver = trip ? toObject((trip as any).driverId) : null;
  const driverName = assignedDriver?.name || input.driverName;
  const driverContactNumber = assignedDriver?.contactNumber;

  const alert = await EmergencyAlert.create({
    driverName,
    vehicleId: input.vehicleId,
    tripId: input.tripId,
    latitude: input.latitude,
    longitude: input.longitude,
    locationLabel: input.locationLabel,
    message: input.message,
    createdBy: input.createdBy,
  });

  await recordNotification({
    category: "SOS",
    title: `Emergency SOS${driverName ? ` from ${driverName}` : ""}`,
    message: input.message,
    severity: "critical",
    recipientRole: "ADMIN",
    metadata: {
      alertId: String(alert._id),
      driverName,
      driverContactNumber,
      vehicleId: input.vehicleId,
      tripId: input.tripId,
      latitude: input.latitude,
      longitude: input.longitude,
      locationLabel: input.locationLabel,
    },
  });

  return alert;
}

export async function getEmergencyAlerts() {
  return EmergencyAlert.find().sort({ createdAt: -1 }).limit(20);
}




