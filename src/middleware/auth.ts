import { Request, Response, NextFunction } from "express";
import { AdminJWTPayload, EmployeeJWTPayload, extractTokenFromHeader, PartnerJWTPayload, verifyAdminToken, verifyPartnerToken } from "../util/auth";
import { ApiResponse } from "../types/response";

// Extended Request interface to include admin data
export interface AuthenticatedAdminRequest extends Request {
  admin?: AdminJWTPayload;
}

// Extended Request interface to include member data
export interface AuthenticatedPartnerRequest extends Request {
  partner?: PartnerJWTPayload;
}
export interface AuthenticatedEmployeeRequest extends Request {
    employee?: EmployeeJWTPayload;
  }
// Authentication middleware with JWT
export const authenticateAdmin = async (
  req: AuthenticatedAdminRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
        error: "Authorization token is required",
      } as ApiResponse<null>);
    }

    // Verify JWT token
    const payload = verifyAdminToken(token) as AdminJWTPayload;

    // Verify it's an admin token (if role is present)
    if (payload.role && payload.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
        error: "Admin authentication is required",
      } as ApiResponse<null>);
    }

    // Attach admin data to request
    req.admin = {
      id: payload.id,
      email: payload.email,
      name: payload.name,
      role: "admin",
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Authentication failed",
      error: "Invalid or expired token",
    } as ApiResponse<null>);
  }
};


// User authentication middleware with JWT
export const authenticatePartner = async (
  req: AuthenticatedPartnerRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
        error: "Authorization token is required",
      } as ApiResponse<null>);
    }

    // Verify member JWT token
    const payload = verifyPartnerToken(token) as PartnerJWTPayload;

    // Attach member data to request
    req.partner = {
      id: payload.id,
      email: payload.email,
      name: payload.name,
      role: "partner",
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Authentication failed",
      error: "Invalid or expired token",
    } as ApiResponse<null>);
  }
};
export const authenticateEmployee = async (
  req: AuthenticatedEmployeeRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
        error: "Authorization token is required",
      } as ApiResponse<null>);
    }

    // Verify partner JWT token
    const payload = verifyPartnerToken(token) as PartnerJWTPayload;

    // Attach partner data to request
    req.employee = {
      id: payload.id,
      email: payload.email,
      name: payload.name,
     
      role: "employee",
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Authentication failed",
      error: "Invalid or expired token",
    } as ApiResponse<null>);
  }
};