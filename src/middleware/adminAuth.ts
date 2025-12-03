import { Request, Response, NextFunction } from "express";
import { verifyAdminToken, extractTokenFromHeader } from "../util/auth.js";
import { AdminService } from "../services/adminService.js";

// Extend Request type to include admin information
declare global {
  namespace Express {
    interface Request {
      adminId?: string;
      adminEmail?: string;
      adminName?: string;
    }
  }
}

// Middleware to authenticate admin requests
export const authenticateAdmin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access token required",
        error: "Authentication failed"
      });
    }

    // Verify token
    const payload = verifyAdminToken(token);

    // Verify admin still exists and is active
    const isAdminValid = await AdminService.verifyAdmin(payload.id);
    if (!isAdminValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid or inactive admin account",
        error: "Authentication failed"
      });
    }

    // Add admin info to request
    req.adminId = payload.id;
    req.adminEmail = payload.email;
    req.adminName = payload.name;

    next();
  } catch (error) {
    console.error("Admin authentication error:", error);
    
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
      error: "Authentication failed"
    });
  }
};

// Middleware to check if admin has specific permissions (extensible for future use)
export const requireAdminPermission = (permission?: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // For now, all authenticated admins have all permissions
    // This can be extended later to check specific permissions
    if (!req.adminId) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required",
        error: "Unauthorized"
      });
    }

    // In the future, you could check permissions here:
    // if (permission && !adminHasPermission(req.adminId, permission)) {
    //   return res.status(403).json({
    //     success: false,
    //     message: "Insufficient permissions",
    //     error: "Forbidden"
    //   });
    // }

    next();
  };
};