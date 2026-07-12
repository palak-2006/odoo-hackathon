import mongoose, { Schema, Document } from "mongoose";

export interface IMaintenanceLog extends Document {
  description: string;
  cost: number;
  date: Date;
  status: string;
  vehicleId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const maintenanceSchema = new Schema<IMaintenanceLog>({
  description: { type: String, required: true },
  cost: { type: Number, default: 0 },
  date: { type: Date, default: Date.now },
  status: { type: String, default: "ACTIVE" },
  vehicleId: { type: Schema.Types.ObjectId, ref: "Vehicle", required: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

export default mongoose.model<IMaintenanceLog>("MaintenanceLog", maintenanceSchema);
