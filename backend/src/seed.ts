import "dotenv/config"
import mongoose from "mongoose"
import bcrypt from "bcryptjs"

const MONGODB_URI = process.env.DATABASE_URL || ""

async function seed() {
  await mongoose.connect(MONGODB_URI)
  console.log("Connected to MongoDB")

  // Drop existing data
  const collections = ["users", "vehicles", "drivers", "trips", "maintenancelogs", "fuellogs", "expenses"]
  for (const name of collections) {
    await mongoose.connection.db.collection(name).deleteMany({})
  }
  console.log("Cleared existing data")

  // ── Users ──
  const hashed = await bcrypt.hash("123456", 10)
  const users = await mongoose.connection.db.collection("users").insertMany([
    { email: "fleet@gmail.com", password: hashed, name: "Alice Fleet", role: "FLEET_MANAGER", createdAt: new Date(), updatedAt: new Date() },
    { email: "dispatcher@gmail.com", password: hashed, name: "Bob Dispatch", role: "DISPATCHER", createdAt: new Date(), updatedAt: new Date() },
    { email: "safety@gmail.com", password: hashed, name: "Carol Safety", role: "SAFETY_OFFICER", createdAt: new Date(), updatedAt: new Date() },
    { email: "finance@gmail.com", password: hashed, name: "Dave Finance", role: "FINANCIAL_ANALYST", createdAt: new Date(), updatedAt: new Date() },
  ])
  const userIds = Object.values(users.insertedIds)
  console.log(`Created ${users.insertedCount} users`)

  // ── Vehicles ──
  const vehicles = await mongoose.connection.db.collection("vehicles").insertMany([
    { registrationNo: "TRK-001", name: "Volvo FH16", type: "Truck", maxLoadCapacity: 25000, odometer: 125430, acquisitionCost: 180000, purchaseDate: new Date("2023-06-15"), status: "AVAILABLE", createdAt: new Date(), updatedAt: new Date() },
    { registrationNo: "TRK-002", name: "Scania R500", type: "Truck", maxLoadCapacity: 22000, odometer: 89210, acquisitionCost: 165000, purchaseDate: new Date("2023-09-01"), status: "AVAILABLE", createdAt: new Date(), updatedAt: new Date() },
    { registrationNo: "VAN-001", name: "Mercedes Sprinter", type: "Van", maxLoadCapacity: 1500, odometer: 45200, acquisitionCost: 52000, purchaseDate: new Date("2024-01-10"), status: "AVAILABLE", createdAt: new Date(), updatedAt: new Date() },
    { registrationNo: "VAN-002", name: "Ford Transit", type: "Van", maxLoadCapacity: 1200, odometer: 31200, acquisitionCost: 48000, purchaseDate: new Date("2024-03-20"), status: "AVAILABLE", createdAt: new Date(), updatedAt: new Date() },
    { registrationNo: "BUS-001", name: "Volvo 9700", type: "Bus", maxLoadCapacity: 5000, odometer: 98700, acquisitionCost: 250000, purchaseDate: new Date("2022-11-05"), status: "AVAILABLE", createdAt: new Date(), updatedAt: new Date() },
    { registrationNo: "MINI-001", name: "Tata Ace", type: "Mini Truck", maxLoadCapacity: 750, odometer: 18200, acquisitionCost: 15000, purchaseDate: new Date("2024-06-01"), status: "AVAILABLE", createdAt: new Date(), updatedAt: new Date() },
    { registrationNo: "TRK-003", name: "MAN TGX", type: "Truck", maxLoadCapacity: 26000, odometer: 23400, acquisitionCost: 195000, purchaseDate: new Date("2024-08-12"), status: "ON_TRIP", createdAt: new Date(), updatedAt: new Date() },
    { registrationNo: "VAN-003", name: "Renault Master", type: "Van", maxLoadCapacity: 1300, odometer: 8900, acquisitionCost: 44000, purchaseDate: new Date("2025-01-05"), status: "IN_SHOP", createdAt: new Date(), updatedAt: new Date() },
  ])
  const vehicleIds = Object.values(vehicles.insertedIds)
  console.log(`Created ${vehicles.insertedCount} vehicles`)

  // ── Drivers ──
  const drivers = await mongoose.connection.db.collection("drivers").insertMany([
    { name: "John Smith", licenseNumber: "LIC-1001", licenseCategory: "A", licenseExpiry: new Date("2027-06-30"), contactNumber: "+1-555-0101", emergencyContact: "+1-555-0199", safetyScore: 92, tripCompletionRate: 95, status: "AVAILABLE", createdAt: new Date(), updatedAt: new Date() },
    { name: "Emma Wilson", licenseNumber: "LIC-1002", licenseCategory: "B", licenseExpiry: new Date("2026-12-15"), contactNumber: "+1-555-0102", emergencyContact: "+1-555-0198", safetyScore: 88, tripCompletionRate: 90, status: "AVAILABLE", createdAt: new Date(), updatedAt: new Date() },
    { name: "Michael Brown", licenseNumber: "LIC-1003", licenseCategory: "A", licenseExpiry: new Date("2025-09-20"), contactNumber: "+1-555-0103", emergencyContact: "+1-555-0197", safetyScore: 75, tripCompletionRate: 82, status: "AVAILABLE", createdAt: new Date(), updatedAt: new Date() },
    { name: "Sarah Davis", licenseNumber: "LIC-1004", licenseCategory: "C", licenseExpiry: new Date("2026-03-10"), contactNumber: "+1-555-0104", emergencyContact: "+1-555-0196", safetyScore: 95, tripCompletionRate: 98, status: "AVAILABLE", createdAt: new Date(), updatedAt: new Date() },
    { name: "James Miller", licenseNumber: "LIC-1005", licenseCategory: "B", licenseExpiry: new Date("2024-11-01"), contactNumber: "+1-555-0105", emergencyContact: "+1-555-0195", safetyScore: 65, tripCompletionRate: 70, status: "AVAILABLE", createdAt: new Date(), updatedAt: new Date() },
    { name: "Lisa Garcia", licenseNumber: "LIC-1006", licenseCategory: "A", licenseExpiry: new Date("2027-01-25"), contactNumber: "+1-555-0106", emergencyContact: "+1-555-0194", safetyScore: 90, tripCompletionRate: 93, status: "ON_TRIP", createdAt: new Date(), updatedAt: new Date() },
  ])
  const driverIds = Object.values(drivers.insertedIds)
  console.log(`Created ${drivers.insertedCount} drivers`)

  // ── Trips ──
  const tripData = [
    { source: "New York, NY", destination: "Boston, MA", cargoWeight: 12000, plannedDistance: 305, actualDistance: 310, fuelConsumed: 95, odometerEnd: 125740, co2Emitted: 254.6, status: "COMPLETED", vehicleId: vehicleIds[0], driverId: driverIds[0], userId: userIds[0], createdAt: new Date("2025-06-10"), updatedAt: new Date("2025-06-10") },
    { source: "Chicago, IL", destination: "Detroit, MI", cargoWeight: 8500, plannedDistance: 470, actualDistance: 465, fuelConsumed: 120, odometerEnd: 89735, co2Emitted: 321.6, status: "COMPLETED", vehicleId: vehicleIds[1], driverId: driverIds[1], userId: userIds[0], createdAt: new Date("2025-06-12"), updatedAt: new Date("2025-06-12") },
    { source: "Los Angeles, CA", destination: "San Francisco, CA", cargoWeight: 600, plannedDistance: 550, actualDistance: 540, fuelConsumed: 60, odometerEnd: 45750, co2Emitted: 160.8, status: "COMPLETED", vehicleId: vehicleIds[2], driverId: driverIds[2], userId: userIds[1], createdAt: new Date("2025-06-14"), updatedAt: new Date("2025-06-14") },
    { source: "Miami, FL", destination: "Orlando, FL", cargoWeight: 400, plannedDistance: 380, actualDistance: 375, fuelConsumed: 42, odometerEnd: 31575, co2Emitted: 112.56, status: "COMPLETED", vehicleId: vehicleIds[3], driverId: driverIds[3], userId: userIds[1], createdAt: new Date("2025-06-15"), updatedAt: new Date("2025-06-15") },
    { source: "Seattle, WA", destination: "Portland, OR", cargoWeight: 18000, plannedDistance: 280, actualDistance: null, fuelConsumed: null, odometerEnd: null, co2Emitted: null, status: "DISPATCHED", vehicleId: vehicleIds[6], driverId: driverIds[5], userId: userIds[1], createdAt: new Date("2025-06-16"), updatedAt: new Date("2025-06-16") },
    { source: "Dallas, TX", destination: "Houston, TX", cargoWeight: 15000, plannedDistance: 360, actualDistance: null, fuelConsumed: null, odometerEnd: null, co2Emitted: null, status: "DRAFT", vehicleId: vehicleIds[0], driverId: driverIds[0], userId: userIds[0], createdAt: new Date("2025-06-17"), updatedAt: new Date("2025-06-17") },
  ]
  await mongoose.connection.db.collection("trips").insertMany(tripData)
  console.log(`Created ${tripData.length} trips`)

  // ── Maintenance Logs ──
  const maintLogs = [
    { description: "Oil Change & Filter", cost: 350, date: new Date("2025-06-01"), status: "RESOLVED", vehicleId: vehicleIds[0], userId: userIds[0], createdAt: new Date(), updatedAt: new Date() },
    { description: "Brake Pad Replacement", cost: 1200, date: new Date("2025-06-05"), status: "RESOLVED", vehicleId: vehicleIds[1], userId: userIds[0], createdAt: new Date(), updatedAt: new Date() },
    { description: "Tire Rotation & Balance", cost: 250, date: new Date("2025-06-10"), status: "RESOLVED", vehicleId: vehicleIds[2], userId: userIds[2], createdAt: new Date(), updatedAt: new Date() },
    { description: "Engine Diagnostics", cost: 450, date: new Date("2025-06-15"), status: "ACTIVE", vehicleId: vehicleIds[7], userId: userIds[0], createdAt: new Date(), updatedAt: new Date() },
    { description: "AC Repair", cost: 800, date: new Date("2025-06-18"), status: "SCHEDULED", vehicleId: vehicleIds[3], userId: userIds[0], createdAt: new Date(), updatedAt: new Date() },
  ]
  await mongoose.connection.db.collection("maintenancelogs").insertMany(maintLogs)
  console.log(`Created ${maintLogs.length} maintenance logs`)

  // ── Fuel Logs ──
  const fuelLogs = [
    { liters: 120, cost: 480, date: new Date("2025-06-10"), vehicleId: vehicleIds[0], userId: userIds[3], createdAt: new Date() },
    { liters: 150, cost: 600, date: new Date("2025-06-12"), vehicleId: vehicleIds[1], userId: userIds[3], createdAt: new Date() },
    { liters: 75, cost: 300, date: new Date("2025-06-14"), vehicleId: vehicleIds[2], userId: userIds[3], createdAt: new Date() },
    { liters: 55, cost: 220, date: new Date("2025-06-15"), vehicleId: vehicleIds[3], userId: userIds[3], createdAt: new Date() },
    { liters: 200, cost: 800, date: new Date("2025-06-16"), vehicleId: vehicleIds[6], userId: userIds[3], createdAt: new Date() },
  ]
  await mongoose.connection.db.collection("fuellogs").insertMany(fuelLogs)
  console.log(`Created ${fuelLogs.length} fuel logs`)

  // ── Expenses ──
  const expenses = [
    { type: "Toll", description: "Highway toll NY-NJ", amount: 85, date: new Date("2025-06-10"), vehicleId: vehicleIds[0], userId: userIds[3], createdAt: new Date() },
    { type: "Parking", description: "Overnight parking Boston", amount: 45, date: new Date("2025-06-10"), vehicleId: vehicleIds[0], userId: userIds[3], createdAt: new Date() },
    { type: "Toll", description: "I-94 tolls", amount: 62, date: new Date("2025-06-12"), vehicleId: vehicleIds[1], userId: userIds[3], createdAt: new Date() },
    { type: "Misc", description: "Vehicle wash & detailing", amount: 120, date: new Date("2025-06-14"), vehicleId: vehicleIds[2], userId: userIds[3], createdAt: new Date() },
    { type: "Parking", description: "Airport parking fee", amount: 35, date: new Date("2025-06-15"), vehicleId: vehicleIds[3], userId: userIds[3], createdAt: new Date() },
  ]
  await mongoose.connection.db.collection("expenses").insertMany(expenses)
  console.log(`Created ${expenses.length} expenses`)

  // Update vehicle statuses to match trips
  // TRK-003 (vehicleIds[6]) is already ON_TRIP via trip
  // VAN-003 (vehicleIds[7]) is already IN_SHOP via maintenance

  console.log("\n✅ Seed complete!")
  console.log("Login credentials:")
  console.log("  Fleet Manager:     fleet@gmail.com / 123456")
  console.log("  Dispatcher:        dispatcher@gmail.com / 123456")
  console.log("  Safety Officer:    safety@gmail.com / 123456")
  console.log("  Financial Analyst: finance@gmail.com / 123456")

  await mongoose.disconnect()
}

seed().catch(err => {
  console.error("Seed failed:", err)
  process.exit(1)
})
