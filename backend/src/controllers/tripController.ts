import { Response } from "express";
import Trip from "../models/Trip";
import Vehicle from "../models/Vehicle";
import Driver from "../models/Driver";
import { AuthRequest } from "../types";
import { calcCO2 } from "../utils";
import { recordNotification } from "../services/fleetIntelligence";

function presentTrip(trip: any) {
  const value = trip.toObject ? trip.toObject() : trip;
  return {
    ...value,
    id: String(value._id || value.id),
    vehicle: value.vehicleId,
    driver: value.driverId,
  };
}

export async function getAll(req: AuthRequest, res: Response) {
  const trips = await Trip.find().populate("vehicleId driverId").sort({ createdAt: -1 });
  res.json(trips.map(presentTrip));
}

export async function getById(req: AuthRequest, res: Response) {
  const trip = await Trip.findById(req.params.id).populate("vehicleId driverId");
  if (!trip) return res.status(404).json({ error: "Trip not found" });
  res.json(presentTrip(trip));
}

export async function create(req: AuthRequest, res: Response) {
  try {
    const { vehicleId, driverId, source, destination, cargoWeight, plannedDistance } = req.body;

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });
    if (vehicle.status !== "AVAILABLE") return res.status(400).json({ error: "Vehicle is not available" });
    if (cargoWeight > vehicle.maxLoadCapacity) return res.status(400).json({ error: "Cargo exceeds max load capacity" });

    const driver = await Driver.findById(driverId);
    if (!driver) return res.status(404).json({ error: "Driver not found" });
    if (driver.status !== "AVAILABLE") return res.status(400).json({ error: "Driver is not available" });
    if (new Date(driver.licenseExpiry) < new Date()) return res.status(400).json({ error: "Driver license has expired" });

    const trip = await Trip.create({ vehicleId, driverId, userId: req.user!.userId, source, destination, cargoWeight: Number(cargoWeight), plannedDistance: Number(plannedDistance) });
    const created = presentTrip(trip);
    await recordNotification({
      category: "TRIP_ASSIGNED",
      title: `Trip created for ${source} to ${destination}`,
      message: `A new trip has been assigned to ${(created as any)?.driver?.name || "a driver"} using ${(created as any)?.vehicle?.name || "a vehicle"}.`,
      severity: "info",
      recipientRole: "ADMIN",
      metadata: { tripId: String(trip._id), vehicleId, driverId, source, destination },
    });
    res.status(201).json(created);
  } catch { res.status(500).json({ error: "Failed to create trip" }); }
}

export async function dispatch(req: AuthRequest, res: Response) {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ error: "Trip not found" });
    if (trip.status !== "DRAFT") return res.status(400).json({ error: "Only draft trips can be dispatched" });

    await Trip.findByIdAndUpdate(req.params.id, { status: "DISPATCHED" });
    await Vehicle.findByIdAndUpdate(trip.vehicleId, { status: "ON_TRIP" });
    await Driver.findByIdAndUpdate(trip.driverId, { status: "ON_TRIP" });
    await recordNotification({
      category: "TRIP_ASSIGNED",
      title: "Trip dispatched",
      message: `Trip ${String(trip._id).slice(-6)} has been dispatched.`,
      severity: "info",
      recipientRole: "ADMIN",
      metadata: { tripId: String(trip._id) },
    });

    res.json(presentTrip(await Trip.findById(req.params.id).populate("vehicleId driverId")));
  } catch { res.status(500).json({ error: "Failed to dispatch trip" }); }
}

export async function complete(req: AuthRequest, res: Response) {
  try {
    const { actualDistance, fuelConsumed, odometerEnd } = req.body;
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ error: "Trip not found" });
    if (trip.status !== "DISPATCHED") return res.status(400).json({ error: "Only dispatched trips can be completed" });

    const co2Emitted = calcCO2(Number(fuelConsumed));

    await Trip.findByIdAndUpdate(req.params.id, { status: "COMPLETED", actualDistance: Number(actualDistance), fuelConsumed: Number(fuelConsumed), odometerEnd: Number(odometerEnd), co2Emitted });
    await Vehicle.findByIdAndUpdate(trip.vehicleId, { status: "AVAILABLE", odometer: Number(odometerEnd) });
    await Driver.findByIdAndUpdate(trip.driverId, { status: "AVAILABLE" });
    await recordNotification({
      category: "TRIP_COMPLETED",
      title: "Trip completed",
      message: `Trip ${String(trip._id).slice(-6)} has been completed successfully.`,
      severity: "success",
      recipientRole: "ADMIN",
      metadata: { tripId: String(trip._id), actualDistance, fuelConsumed, odometerEnd },
    });

    res.json(presentTrip(await Trip.findById(req.params.id).populate("vehicleId driverId")));
  } catch { res.status(500).json({ error: "Failed to complete trip" }); }
}

export async function cancelTrip(req: AuthRequest, res: Response) {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ error: "Trip not found" });
    if (trip.status === "COMPLETED" || trip.status === "CANCELLED") return res.status(400).json({ error: "Trip cannot be cancelled" });

    await Trip.findByIdAndUpdate(req.params.id, { status: "CANCELLED" });
    await Vehicle.findByIdAndUpdate(trip.vehicleId, { status: "AVAILABLE" });
    await Driver.findByIdAndUpdate(trip.driverId, { status: "AVAILABLE" });
    await recordNotification({
      category: "TRIP_COMPLETED",
      title: "Trip cancelled",
      message: `Trip ${String(trip._id).slice(-6)} was cancelled.`,
      severity: "warning",
      recipientRole: "ADMIN",
      metadata: { tripId: String(trip._id) },
    });

    res.json(presentTrip(await Trip.findById(req.params.id).populate("vehicleId driverId")));
  } catch { res.status(500).json({ error: "Failed to cancel trip" }); }
}
