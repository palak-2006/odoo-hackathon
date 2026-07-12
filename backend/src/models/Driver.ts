import mongoose, { Schema, Document } from "mongoose";

export interface IDriver extends Document {
  name: string;
  licenseNumber: string;
  licenseCategory: string;
  licenseExpiry: Date;
  contactNumber: string;
  emergencyContact?: string;
  safetyScore: number;
  tripCompletionRate?: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

const driverSchema = new Schema<IDriver>({
  name: { type: String, required: true },
  licenseNumber: { type: String, required: true, unique: true },
  licenseCategory: { type: String, required: true },
  licenseExpiry: { type: Date, required: true },
  contactNumber: { type: String, required: true },
  emergencyContact: { type: String },
  safetyScore: { type: Number, default: 100 },
  tripCompletionRate: { type: Number, default: 100 },
  status: { type: String, enum: ["AVAILABLE", "ON_TRIP", "OFF_DUTY", "SUSPENDED"], default: "AVAILABLE" },
}, { timestamps: true });

export default mongoose.model<IDriver>("Driver", driverSchema);
