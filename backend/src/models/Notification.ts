import mongoose, { Schema, Document } from "mongoose";

export interface INotification extends Document {
  category: string;
  title: string;
  message: string;
  severity: "info" | "warning" | "critical" | "success";
  recipientRole?: string;
  readAt?: Date;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>({
  category: { type: String, required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  severity: { type: String, enum: ["info", "warning", "critical", "success"], default: "info" },
  recipientRole: { type: String },
  readAt: { type: Date },
  metadata: { type: Schema.Types.Mixed },
}, { timestamps: true });

export default mongoose.model<INotification>("Notification", notificationSchema);
