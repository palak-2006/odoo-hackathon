import { Router } from "express";
import { getAll, create } from "../controllers/expenseController";
import { authenticate } from "../middleware/auth";

const router = Router();
router.use(authenticate);
router.get("/", getAll);
router.post("/", create);
export default router;
