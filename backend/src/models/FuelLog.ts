import mongoose, { Schema, Document } from "mongoose";

export interface IFuelLog extends Document {
  liters: number;
  cost: number;
  date: Date;
  vehicleId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  createdAt: Date;
}

const fuelSchema = new Schema<IFuelLog>({
  liters: { type: Number, required: true },
  cost: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  vehicleId: { type: Schema.Types.ObjectId, ref: "Vehicle", required: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

export default mongoose.model<IFuelLog>("FuelLog", fuelSchema);
