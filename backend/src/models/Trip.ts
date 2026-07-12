import mongoose, { Schema, Document } from "mongoose";

export interface ITrip extends Document {
  source: string;
  destination: string;
  cargoWeight: number;
  plannedDistance: number;
  actualDistance?: number;
  fuelConsumed?: number;
  odometerEnd?: number;
  co2Emitted?: number;
  status: string;
  vehicleId: mongoose.Types.ObjectId;
  driverId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const tripSchema = new Schema<ITrip>({
  source: { type: String, required: true },
  destination: { type: String, required: true },
  cargoWeight: { type: Number, required: true },
  plannedDistance: { type: Number, required: true },
  actualDistance: { type: Number },
  fuelConsumed: { type: Number },
  odometerEnd: { type: Number },
  co2Emitted: { type: Number },
  status: { type: String, enum: ["DRAFT", "DISPATCHED", "COMPLETED", "CANCELLED"], default: "DRAFT" },
  vehicleId: { type: Schema.Types.ObjectId, ref: "Vehicle", required: true },
  driverId: { type: Schema.Types.ObjectId, ref: "Driver", required: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

export default mongoose.model<ITrip>("Trip", tripSchema);
