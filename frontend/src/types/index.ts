export interface User {
  id: number; email: string; name: string;   role: "FLEET_MANAGER" | "DISPATCHER" | "SAFETY_OFFICER" | "FINANCIAL_ANALYST" | "ADMIN";
}
export interface Vehicle {
  id: number; registrationNo: string; name: string; type: string; maxLoadCapacity: number;
  odometer: number; acquisitionCost: number; purchaseDate?: string; status: "AVAILABLE" | "ON_TRIP" | "IN_SHOP" | "RETIRED";
  createdAt: string; updatedAt: string;
}
export interface Driver {
  id: number; name: string; licenseNumber: string; licenseCategory: string; licenseExpiry: string;
  contactNumber: string; emergencyContact?: string; safetyScore: number; tripCompletionRate?: number;
  status: "AVAILABLE" | "ON_TRIP" | "OFF_DUTY" | "SUSPENDED";
  createdAt: string; updatedAt: string;
}
export interface Trip {
  id: number; source: string; destination: string; cargoWeight: number; plannedDistance: number;
  actualDistance: number | null; fuelConsumed: number | null; odometerEnd: number | null;
  co2Emitted: number | null; status: "DRAFT" | "DISPATCHED" | "COMPLETED" | "CANCELLED";
  createdAt: string; updatedAt: string; vehicleId: number; vehicle: Vehicle;
  driverId: number; driver: Driver; userId: number;
}
export interface MaintenanceLog {
  id: number; description: string; cost: number; date: string; status: string;
  vehicleId: number; vehicle: Vehicle; userId: number; createdAt: string;
}
export interface FuelLog {
  id: number; liters: number; cost: number; date: string; vehicleId: number; vehicle: Vehicle; userId: number;
}
export interface DashboardKPI {
  activeVehicles: number; availableVehicles: number; inShopVehicles: number; activeTrips: number;
  pendingTrips: number; driversOnDuty: number; fleetUtilization: number; totalVehicles: number; totalDrivers: number;
}
export interface CarbonReport {
  totalCO2: number; totalTrips: number; byVehicle: Record<string, number>;
  byDriver: Record<string, { co2: number; trips: number }>;
}
export interface OperationalCost {
  vehicleId: number; name: string; registrationNo: string; fuelCost: number;
  maintenanceCost: number; totalCost: number; acquisitionCost: number; roi: number;
}
