import mongoose, { Schema, Document } from "mongoose";

export interface IExpense extends Document {
  type: string;
  description?: string;
  amount: number;
  date: Date;
  vehicleId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  createdAt: Date;
}

const expenseSchema = new Schema<IExpense>({
  type: { type: String, required: true },
  description: { type: String },
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  vehicleId: { type: Schema.Types.ObjectId, ref: "Vehicle", required: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

export default mongoose.model<IExpense>("Expense", expenseSchema);
