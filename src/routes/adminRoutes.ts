import { Router } from "express";
import { AdminController } from "../controller/adminController";
import { authenticateAdmin } from "../middleware/auth";


const adminRoutes = Router();

// Public routes (no authentication required)
adminRoutes.post("/login", AdminController.login);
adminRoutes.post("/create", AdminController.createAdmin); // For development/setup

// Protected routes (authentication required)
adminRoutes.get("/profile", authenticateAdmin, AdminController.getProfile);

export default adminRoutes;