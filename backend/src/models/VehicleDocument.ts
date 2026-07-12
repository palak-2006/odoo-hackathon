import mongoose, { Schema, Document } from "mongoose";

export interface IVehicleDocument extends Document {
  vehicleId: mongoose.Types.ObjectId;
  documentType: "INSURANCE" | "REGISTRATION" | "POLLUTION" | "ROADWORTHINESS" | "OTHER";
  fileName: string;
  mimeType: string;
  contentBase64: string;
  expiryDate?: Date;
  notes?: string;
  uploadedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const vehicleDocumentSchema = new Schema<IVehicleDocument>({
  vehicleId: { type: Schema.Types.ObjectId, ref: "Vehicle", required: true },
  documentType: { type: String, enum: ["INSURANCE", "REGISTRATION", "POLLUTION", "ROADWORTHINESS", "OTHER"], required: true },
  fileName: { type: String, required: true },
  mimeType: { type: String, required: true },
  contentBase64: { type: String, required: true },
  expiryDate: { type: Date },
  notes: { type: String },
  uploadedBy: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

export default mongoose.model<IVehicleDocument>("VehicleDocument", vehicleDocumentSchema);
