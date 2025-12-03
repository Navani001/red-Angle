import bcrypt from "bcryptjs";
import prisma from "../config/prisma";
import { generateAdminToken } from "../util/auth";
import { ENV } from "../config/env";


export interface AdminLoginData {
  email: string;
  password: string;
}

export interface AdminResponse {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AdminLoginResponse {
  admin: AdminResponse;
  token: string;
}

export class AdminService {
  // Login admin
  static async loginAdmin(loginData: AdminLoginData): Promise<AdminLoginResponse> {
    const { email, password } = loginData;

    // Find admin by email

    const admin = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!admin) {
      throw new Error("Invalid email or password");
    }

    // Check if admin is active
    if (!admin.isActive) {
      throw new Error("Admin account is deactivated");
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      throw new Error("Invalid email or password");
    }

    // Generate JWT token
    const token = generateAdminToken({
      id: admin.id,
      email: admin.email,
      name: admin.name,
    });

    // Return admin data (excluding password) and token
    const adminResponse: AdminResponse = {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      isActive: admin.isActive,
      createdAt: admin.createdAt,
      updatedAt: admin.updatedAt,
    };

    return {
      admin: adminResponse,
      token,
    };
  }

  // Create admin (for setup purposes)
  static async createAdmin(adminData: {
    email: string;
    name: string;
    password: string;
  }): Promise<AdminResponse> {
    const { email, name, password } = adminData;

    // Check if admin with email already exists
    const existingAdmin = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingAdmin) {
      throw new Error("Admin with this email already exists");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, ENV.BCRYPT_SALT_ROUNDS);

    // Create admin
    const admin = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        name,
        password: hashedPassword,
      },
    });

    // Return admin data (excluding password)
    return {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      isActive: admin.isActive,
      createdAt: admin.createdAt,
      updatedAt: admin.updatedAt,
    };
  }

  // Get admin by ID
  static async getAdminById(adminId: string): Promise<AdminResponse | null> {
    const admin = await prisma.user.findUnique({
      where: { id: adminId },
    });

    if (!admin) {
      return null;
    }

    return {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      isActive: admin.isActive,
      createdAt: admin.createdAt,
      updatedAt: admin.updatedAt,
    };
  }

  // Verify admin exists and is active
  static async verifyAdmin(adminId: string): Promise<boolean> {
    const admin = await prisma.user.findUnique({
      where: { id: adminId },
      select: { isActive: true },
    });

    return admin?.isActive || false;
  }
}