import { Router } from "express";
import adminRoutes from "./adminRoutes";

const router = Router();

// API routes
router.use("/api/admin", adminRoutes);


export default router;