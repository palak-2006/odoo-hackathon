import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { Driver, Expense, FuelLog, MaintenanceLog, Trip, User, Vehicle } from "./models";

const uri = process.env.DATABASE_URL;
const at = (value: string) => new Date(`${value}T09:00:00.000Z`);

async function seed() {
  if (!uri) throw new Error("DATABASE_URL is required");
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  // This script deliberately resets only the database selected in DATABASE_URL.
  await mongoose.connection.db!.dropDatabase();
  console.log("Cleared TransitOps application database");

  const password = await bcrypt.hash("123456", 10);
  const [fleetManager, dispatcher, safetyOfficer, financialAnalyst, admin] = await User.create([
    { email: "fleet@gmail.com", password, name: "Fleet Manager", role: "FLEET_MANAGER" },
    { email: "dispatcher@gmail.com", password, name: "Dispatch Coordinator", role: "DISPATCHER" },
    { email: "safety@gmail.com", password, name: "Safety Officer", role: "SAFETY_OFFICER" },
    { email: "finance@gmail.com", password, name: "Financial Analyst", role: "FINANCIAL_ANALYST" },
    { email: "admin@gmail.com", password, name: "System Administrator", role: "ADMIN" },
  ]);

  const vehicles = await Vehicle.create([
    { registrationNo: "MH-12-TR-4821", name: "Tata Prima 5530.S", type: "Truck", maxLoadCapacity: 28000, odometer: 186420, acquisitionCost: 3850000, purchaseDate: at("2023-03-14"), status: "AVAILABLE" },
    { registrationNo: "MH-14-TR-9076", name: "Ashok Leyland AVTR 4825", type: "Truck", maxLoadCapacity: 25000, odometer: 142880, acquisitionCost: 3450000, purchaseDate: at("2023-09-22"), status: "ON_TRIP" },
    { registrationNo: "KA-01-AB-6412", name: "Eicher Pro 3019", type: "Truck", maxLoadCapacity: 7500, odometer: 95410, acquisitionCost: 2180000, purchaseDate: at("2024-01-18"), status: "AVAILABLE" },
    { registrationNo: "TN-38-AD-2290", name: "Mahindra Blazo X 42", type: "Truck", maxLoadCapacity: 19000, odometer: 76350, acquisitionCost: 3120000, purchaseDate: at("2024-06-07"), status: "AVAILABLE" },
    { registrationNo: "GJ-05-BX-7814", name: "Tata Intra V50", type: "Mini Truck", maxLoadCapacity: 1500, odometer: 38400, acquisitionCost: 925000, purchaseDate: at("2025-02-12"), status: "IN_SHOP" },
    { registrationNo: "DL-01-CV-4108", name: "Force Traveller 3350", type: "Van", maxLoadCapacity: 1700, odometer: 51620, acquisitionCost: 1650000, purchaseDate: at("2024-10-05"), status: "AVAILABLE" },
    { registrationNo: "MH-43-DP-6651", name: "BharatBenz 2823C", type: "Truck", maxLoadCapacity: 22000, odometer: 118240, acquisitionCost: 3340000, purchaseDate: at("2023-11-30"), status: "AVAILABLE" },
    { registrationNo: "RJ-14-ET-3089", name: "Eicher Pro 2059", type: "Truck", maxLoadCapacity: 5000, odometer: 68990, acquisitionCost: 1720000, purchaseDate: at("2025-05-21"), status: "AVAILABLE" },
  ]);

  const drivers = await Driver.create([
    { name: "Arjun Mehta", licenseNumber: "MH-DL-142018-0004812", licenseCategory: "HMV", licenseExpiry: at("2028-04-18"), contactNumber: "+91 98220 11442", emergencyContact: "+91 98220 11499", safetyScore: 96, tripCompletionRate: 98, status: "AVAILABLE" },
    { name: "Priya Nair", licenseNumber: "MH-DL-122016-0010837", licenseCategory: "HMV", licenseExpiry: at("2027-11-09"), contactNumber: "+91 98904 67218", emergencyContact: "+91 98904 67290", safetyScore: 94, tripCompletionRate: 97, status: "ON_TRIP" },
    { name: "Ravi Kumar", licenseNumber: "KA-DL-142019-0007221", licenseCategory: "HMV", licenseExpiry: at("2028-01-27"), contactNumber: "+91 98451 43180", emergencyContact: "+91 98451 43181", safetyScore: 89, tripCompletionRate: 95, status: "AVAILABLE" },
    { name: "Sneha Patel", licenseNumber: "GJ-DL-142021-0003914", licenseCategory: "LMV", licenseExpiry: at("2029-06-14"), contactNumber: "+91 99789 55108", emergencyContact: "+91 99789 55109", safetyScore: 98, tripCompletionRate: 99, status: "AVAILABLE" },
    { name: "Vikram Singh", licenseNumber: "RJ-DL-142017-0008260", licenseCategory: "HMV", licenseExpiry: at("2027-08-22"), contactNumber: "+91 97831 20419", emergencyContact: "+91 97831 20420", safetyScore: 86, tripCompletionRate: 92, status: "OFF_DUTY" },
    { name: "Farhan Ali", licenseNumber: "DL-DL-142020-0005126", licenseCategory: "HMV", licenseExpiry: at("2028-12-02"), contactNumber: "+91 98111 84672", emergencyContact: "+91 98111 84673", safetyScore: 91, tripCompletionRate: 96, status: "AVAILABLE" },
  ]);

  await Trip.create([
    { source: "Pune, Maharashtra", destination: "Mumbai, Maharashtra", cargoWeight: 18400, plannedDistance: 150, actualDistance: 154, fuelConsumed: 42, odometerEnd: 186420, co2Emitted: 112.56, status: "COMPLETED", vehicleId: vehicles[0]._id, driverId: drivers[0]._id, userId: dispatcher._id, createdAt: at("2026-07-01"), updatedAt: at("2026-07-01") },
    { source: "Nashik, Maharashtra", destination: "Pune, Maharashtra", cargoWeight: 21000, plannedDistance: 212, actualDistance: 218, fuelConsumed: 61, odometerEnd: 142880, co2Emitted: 163.48, status: "COMPLETED", vehicleId: vehicles[1]._id, driverId: drivers[1]._id, userId: dispatcher._id, createdAt: at("2026-07-03"), updatedAt: at("2026-07-03") },
    { source: "Bengaluru, Karnataka", destination: "Chennai, Tamil Nadu", cargoWeight: 6200, plannedDistance: 348, actualDistance: 355, fuelConsumed: 66, odometerEnd: 95410, co2Emitted: 176.88, status: "COMPLETED", vehicleId: vehicles[2]._id, driverId: drivers[2]._id, userId: fleetManager._id, createdAt: at("2026-07-05"), updatedAt: at("2026-07-05") },
    { source: "Ahmedabad, Gujarat", destination: "Surat, Gujarat", cargoWeight: 1250, plannedDistance: 267, actualDistance: 270, fuelConsumed: 32, odometerEnd: 38400, co2Emitted: 85.76, status: "COMPLETED", vehicleId: vehicles[4]._id, driverId: drivers[3]._id, userId: dispatcher._id, createdAt: at("2026-07-07"), updatedAt: at("2026-07-07") },
    { source: "Mumbai, Maharashtra", destination: "Indore, Madhya Pradesh", cargoWeight: 23800, plannedDistance: 590, status: "DISPATCHED", vehicleId: vehicles[1]._id, driverId: drivers[1]._id, userId: dispatcher._id, createdAt: at("2026-07-11"), updatedAt: at("2026-07-11") },
    { source: "Delhi, NCR", destination: "Jaipur, Rajasthan", cargoWeight: 4200, plannedDistance: 281, status: "DRAFT", vehicleId: vehicles[7]._id, driverId: drivers[5]._id, userId: dispatcher._id, createdAt: at("2026-07-12"), updatedAt: at("2026-07-12") },
  ]);

  await MaintenanceLog.create([
    { description: "Preventive service: engine oil, filters and 40-point inspection", cost: 18400, date: at("2026-06-24"), status: "RESOLVED", vehicleId: vehicles[0]._id, userId: safetyOfficer._id },
    { description: "Front brake pads and air-line inspection", cost: 12600, date: at("2026-06-29"), status: "RESOLVED", vehicleId: vehicles[2]._id, userId: safetyOfficer._id },
    { description: "Clutch inspection and gearbox calibration", cost: 26750, date: at("2026-07-10"), status: "ACTIVE", vehicleId: vehicles[4]._id, userId: safetyOfficer._id },
    { description: "Scheduled tyre rotation and wheel alignment", cost: 5400, date: at("2026-07-18"), status: "SCHEDULED", vehicleId: vehicles[6]._id, userId: safetyOfficer._id },
  ]);

  await FuelLog.create([
    { liters: 320, cost: 30112, date: at("2026-07-01"), vehicleId: vehicles[0]._id, userId: financialAnalyst._id },
    { liters: 410, cost: 38950, date: at("2026-07-03"), vehicleId: vehicles[1]._id, userId: financialAnalyst._id },
    { liters: 180, cost: 17010, date: at("2026-07-05"), vehicleId: vehicles[2]._id, userId: financialAnalyst._id },
    { liters: 95, cost: 8975, date: at("2026-07-07"), vehicleId: vehicles[4]._id, userId: financialAnalyst._id },
    { liters: 260, cost: 24648, date: at("2026-07-09"), vehicleId: vehicles[6]._id, userId: financialAnalyst._id },
  ]);

  await Expense.create([
    { type: "Toll", description: "Mumbai–Pune Expressway toll", amount: 2240, date: at("2026-07-01"), vehicleId: vehicles[0]._id, userId: financialAnalyst._id },
    { type: "Parking", description: "Nashik logistics hub overnight parking", amount: 850, date: at("2026-07-03"), vehicleId: vehicles[1]._id, userId: financialAnalyst._id },
    { type: "Loading", description: "Pallet handling at Chennai receiving dock", amount: 1650, date: at("2026-07-05"), vehicleId: vehicles[2]._id, userId: financialAnalyst._id },
    { type: "Toll", description: "NH48 Ahmedabad–Surat toll", amount: 1080, date: at("2026-07-07"), vehicleId: vehicles[4]._id, userId: financialAnalyst._id },
  ]);

  console.log("Seeded 5 users, 8 vehicles, 6 drivers, 6 trips, 4 maintenance logs, 5 fuel logs and 4 expenses.");
  await mongoose.disconnect();
}

seed().catch(async error => {
  console.error("Seed failed:", error);
  await mongoose.disconnect();
  process.exit(1);
});
