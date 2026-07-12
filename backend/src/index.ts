import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./models";
import authRoutes from "./routes/authRoutes";
import vehicleRoutes from "./routes/vehicleRoutes";
import driverRoutes from "./routes/driverRoutes";
import tripRoutes from "./routes/tripRoutes";
import maintenanceRoutes from "./routes/maintenanceRoutes";
import fuelRoutes from "./routes/fuelRoutes";
import expenseRoutes from "./routes/expenseRoutes";
import reportRoutes from "./routes/reportRoutes";
import intelligenceRoutes from "./routes/intelligenceRoutes";
import documentRoutes from "./routes/documentRoutes";
import { startFleetWatchers } from "./services/fleetIntelligence";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/drivers", driverRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/maintenance", maintenanceRoutes);
app.use("/api/fuel", fuelRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/intelligence", intelligenceRoutes);
app.use("/api/documents", documentRoutes);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
  startFleetWatchers().catch(error => console.error("Fleet watcher startup failed", error));
});
