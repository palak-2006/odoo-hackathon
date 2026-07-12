import mongoose, { Schema, Document } from "mongoose";

export interface IVehicle extends Document {
  registrationNo: string;
  name: string;
  type: string;
  maxLoadCapacity: number;
  odometer: number;
  acquisitionCost: number;
  purchaseDate?: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

const vehicleSchema = new Schema<IVehicle>({
  registrationNo: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  type: { type: String, enum: ["Truck", "Van", "Bus", "Mini Truck"], required: true },
  maxLoadCapacity: { type: Number, required: true },
  odometer: { type: Number, default: 0 },
  acquisitionCost: { type: Number, default: 0 },
  purchaseDate: { type: Date },
  status: { type: String, enum: ["AVAILABLE", "ON_TRIP", "IN_SHOP", "RETIRED"], default: "AVAILABLE" },
}, { timestamps: true });

export default mongoose.model<IVehicle>("Vehicle", vehicleSchema);
