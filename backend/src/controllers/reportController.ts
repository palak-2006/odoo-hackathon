import { Response } from "express";
import Vehicle from "../models/Vehicle";
import Driver from "../models/Driver";
import Trip from "../models/Trip";
import FuelLog from "../models/FuelLog";
import MaintenanceLog from "../models/MaintenanceLog";
import { AuthRequest } from "../types";

export async function dashboardKPI(req: AuthRequest, res: Response) {
  try {
    const [vehicles, drivers, trips] = await Promise.all([
      Vehicle.find(), Driver.find(), Trip.find(),
    ]);

    const activeVehicles = vehicles.filter(v => v.status === "ON_TRIP").length;
    const availableVehicles = vehicles.filter(v => v.status === "AVAILABLE").length;
    const inShopVehicles = vehicles.filter(v => v.status === "IN_SHOP").length;
    const activeTrips = trips.filter(t => t.status === "DISPATCHED").length;
    const pendingTrips = trips.filter(t => t.status === "DRAFT").length;
    const driversOnDuty = drivers.filter(d => d.status === "ON_TRIP").length;
    const fleetUtilization = vehicles.length > 0 ? Math.round((activeVehicles / vehicles.length) * 100) : 0;

    res.json({ activeVehicles, availableVehicles, inShopVehicles, activeTrips, pendingTrips, driversOnDuty, fleetUtilization, totalVehicles: vehicles.length, totalDrivers: drivers.length });
  } catch { res.status(500).json({ error: "Failed to fetch KPIs" }); }
}

export async function dashboardTrips(req: AuthRequest, res: Response) {
  try {
    const trips = await Trip.find().populate("vehicleId driverId").sort({ createdAt: -1 }).limit(5);
    res.json(trips.map(trip => {
      const value: any = trip.toObject();
      return { ...value, id: String(value._id), vehicle: value.vehicleId, driver: value.driverId };
    }));
  } catch { res.status(500).json({ error: "Failed to fetch dashboard trips" }); }
}

export async function fuelEfficiency(req: AuthRequest, res: Response) {
  try {
    const trips = await Trip.find({ status: "COMPLETED", fuelConsumed: { $ne: null } }).populate("vehicleId");
    const data = trips.map(t => ({
      vehicleName: (t.vehicleId as any)?.name || "",
      registrationNo: (t.vehicleId as any)?.registrationNo || "",
      distance: t.actualDistance || 0,
      fuelConsumed: t.fuelConsumed || 0,
      efficiency: t.fuelConsumed ? ((t.actualDistance || 0) / t.fuelConsumed).toFixed(2) : "0",
      co2Emitted: t.co2Emitted,
    }));
    res.json(data);
  } catch { res.status(500).json({ error: "Failed to fetch fuel efficiency" }); }
}

export async function operationalCost(req: AuthRequest, res: Response) {
  try {
    const [vehicles, fuelLogs, maintLogs] = await Promise.all([
      Vehicle.find(), FuelLog.find(), MaintenanceLog.find(),
    ]);

    const data = vehicles.map(v => {
      const fuelCost = fuelLogs.filter(f => String(f.vehicleId) === String(v.id)).reduce((s, f) => s + f.cost, 0);
      const maintCost = maintLogs.filter(m => String(m.vehicleId) === String(v.id)).reduce((s, m) => s + m.cost, 0);
      const totalCost = fuelCost + maintCost;
      const revenue = totalCost * 1.5;
      const roi = v.acquisitionCost > 0 ? ((revenue - totalCost) / v.acquisitionCost) * 100 : 0;
      return { vehicleId: v.id, name: v.name, registrationNo: v.registrationNo, fuelCost, maintenanceCost: maintCost, totalCost, acquisitionCost: v.acquisitionCost, roi: Math.round(roi * 100) / 100 };
    });
    res.json(data);
  } catch { res.status(500).json({ error: "Failed to fetch operational costs" }); }
}

export async function carbonReport(req: AuthRequest, res: Response) {
  try {
    const trips = await Trip.find({ status: "COMPLETED", co2Emitted: { $ne: null } }).populate("vehicleId driverId");
    const totalCO2 = trips.reduce((s, t) => s + (t.co2Emitted || 0), 0);
    const byVehicle: Record<string, number> = {};
    const byDriver: Record<string, { co2: number; trips: number }> = {};

    trips.forEach(t => {
      const v = t.vehicleId as any;
      const d = t.driverId as any;
      if (v) byVehicle[v.registrationNo] = (byVehicle[v.registrationNo] || 0) + (t.co2Emitted || 0);
      if (d) {
        const cur = byDriver[d.name] || { co2: 0, trips: 0 };
        byDriver[d.name] = { co2: cur.co2 + (t.co2Emitted || 0), trips: cur.trips + 1 };
      }
    });

    res.json({ totalCO2: Math.round(totalCO2 * 100) / 100, totalTrips: trips.length, byVehicle, byDriver });
  } catch { res.status(500).json({ error: "Failed to fetch carbon report" }); }
}
