import { Request, Response } from "express";
import { AdminService, AdminLoginData } from "../services/adminService";

import { AdminLoginRequest } from "../types/request";

export class AdminController {
  // Login admin
  static async login(req: Request, res: Response) {
    try {
      const { email, password }: AdminLoginRequest = req.body;

      // Validate input
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: "Email and password are required",
          error: "Validation failed"
        });
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email format",
          error: "Validation failed"
        });
      }

      // Validate password length
      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 6 characters long",
          error: "Validation failed"
        });
      }

      const loginData: AdminLoginData = { email, password };
      const result = await AdminService.loginAdmin(loginData);

      return res.status(200).json({
        success: true,
        message: "Admin logged in successfully",
        data: result
      });

    } catch (error) {
      console.error("Admin login error:", error);
      
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
      
      // Handle specific error cases
      if (errorMessage.includes("Invalid email or password")) {
        return res.status(401).json({
          success: false,
          message: "Invalid credentials",
          error: "Authentication failed"
        });
      }

      if (errorMessage.includes("deactivated")) {
        return res.status(403).json({
          success: false,
          message: "Account is deactivated",
          error: "Access denied"
        });
      }

      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: errorMessage
      });
    }
  }

  // Create admin (for setup/development purposes)
  static async createAdmin(req: Request, res: Response) {
    try {
      const { email, name, password } = req.body;

      // Validate input
      if (!email || !name || !password) {
        return res.status(400).json({
          success: false,
          message: "Email, name, and password are required",
          error: "Validation failed"
        });
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email format",
          error: "Validation failed"
        });
      }

      // Validate password strength
      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 8 characters long",
          error: "Validation failed"
        });
      }

      // Validate name
      if (name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: "Name must be at least 2 characters long",
          error: "Validation failed"
        });
      }

      const adminData = {
        email: email.trim(),
        name: name.trim(),
        password
      };

      const admin = await AdminService.createAdmin(adminData);

      return res.status(201).json({
        success: true,
        message: "Admin created successfully",
        data: admin
      });

    } catch (error) {
      console.error("Create admin error:", error);
      
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
      
      // Handle specific error cases
      if (errorMessage.includes("already exists")) {
        return res.status(409).json({
          success: false,
          message: "Admin with this email already exists",
          error: "Conflict"
        });
      }

      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: errorMessage
      });
    }
  }

  // Get current admin profile
  static async getProfile(req: Request, res: Response) {
    try {
      // Extract admin ID from token (middleware should set this)
      const adminId = (req as any).adminId;

      if (!adminId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
          error: "Unauthorized"
        });
      }

      const admin = await AdminService.getAdminById(adminId);

      if (!admin) {
        return res.status(404).json({
          success: false,
          message: "Admin not found",
          error: "Not found"
        });
      }

      return res.status(200).json({
        success: true,
        message: "Admin profile retrieved successfully",
        data: admin
      });

    } catch (error) {
      console.error("Get admin profile error:", error);
      
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
      
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: errorMessage
      });
    }
  }
}