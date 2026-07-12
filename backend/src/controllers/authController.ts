import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User";
import { AuthRequest } from "../types";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";

export async function signup(req: Request, res: Response) {
  try {
    const { password, name, role } = req.body;
    const email = String(req.body.email || "").trim().toLowerCase();
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: "Email already in use" });

    const validRoles = ["FLEET_MANAGER", "DISPATCHER", "SAFETY_OFFICER", "FINANCIAL_ANALYST"];
    const userRole = validRoles.includes(role) ? role : "DISPATCHER";

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hashed, name, role: userRole });

    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "24h" });
    res.status(201).json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch { res.status(500).json({ error: "Signup failed" }); }
}

export async function login(req: Request, res: Response) {
  try {
    const { password, role } = req.body;
    const email = String(req.body.email || "").trim().toLowerCase();
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });

    if (role && user.role !== role) return res.status(401).json({ error: "Invalid role for this account" });

    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "24h" });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch { res.status(500).json({ error: "Login failed" }); }
}

export async function forgotPassword(req: Request, res: Response) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(200).json({ message: "If the email exists, a reset link has been sent." });
    res.json({ message: "If the email exists, a reset link has been sent." });
  } catch { res.status(500).json({ error: "Failed to process request" }); }
}

export async function getMe(req: AuthRequest, res: Response) {
  try {
    const user = await User.findById(req.user!.userId).select("id email name role");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch { res.status(500).json({ error: "Failed to fetch user" }); }
}
