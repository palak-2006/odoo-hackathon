import { Response } from "express";
import Expense from "../models/Expense";
import { AuthRequest } from "../types";

export async function getAll(req: AuthRequest, res: Response) {
  const expenses = await Expense.find().populate("vehicleId").sort({ date: -1 });
  res.json(expenses);
}

export async function create(req: AuthRequest, res: Response) {
  try {
    const { vehicleId, type, description, amount, date } = req.body;
    const expense = await Expense.create({ vehicleId, userId: req.user!.userId, type, description, amount: Number(amount), date: new Date(date || new Date()) });
    res.status(201).json(expense);
  } catch { res.status(500).json({ error: "Failed to create expense" }); }
}
