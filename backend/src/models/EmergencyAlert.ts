import mongoose, { Schema, Document } from "mongoose";

export interface IEmergencyAlert extends Document {
  driverName?: string;
  vehicleId?: mongoose.Types.ObjectId;
  tripId?: mongoose.Types.ObjectId;
  latitude?: number;
  longitude?: number;
  locationLabel?: string;
  message: string;
  status: "OPEN" | "ACKNOWLEDGED" | "RESOLVED";
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const emergencyAlertSchema = new Schema<IEmergencyAlert>({
  driverName: { type: String },
  vehicleId: { type: Schema.Types.ObjectId, ref: "Vehicle" },
  tripId: { type: Schema.Types.ObjectId, ref: "Trip" },
  latitude: { type: Number },
  longitude: { type: Number },
  locationLabel: { type: String },
  message: { type: String, required: true },
  status: { type: String, enum: ["OPEN", "ACKNOWLEDGED", "RESOLVED"], default: "OPEN" },
  createdBy: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

export default mongoose.model<IEmergencyAlert>("EmergencyAlert", emergencyAlertSchema);
