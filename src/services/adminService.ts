import bcrypt from "bcryptjs";
import prisma from "../config/prisma";
import { generateAdminToken } from "../util/auth";
import { ENV } from "../config/env";

export interface AdminLoginData {
  email: string;
  password: string;
}

export interface AdminResponse {
  id: number;
  email: string;
  name: string;
  isActive: boolean;
  createdAt: Date | null;
}

export interface AdminLoginResponse {
  admin: AdminResponse;
  token: string;
}

export class AdminService {

  static async loginAdmin(loginData: AdminLoginData): Promise<AdminLoginResponse> {
    const { email, password } = loginData;

    const admin = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        employeesDetail: true
      }
    });

    if (!admin) throw new Error("Invalid email or password");

    const isActive = admin.employeesDetail?.isActive ?? true;

    if (!isActive) throw new Error("Admin account is deactivated");

    const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isPasswordValid) throw new Error("Invalid email or password");

    const token = generateAdminToken({
      id: admin.userId.toString(), // FIXED
      email: admin.email,
      name: admin.employeesDetail?.firstName ?? "" // FIXED
    });

    const adminResponse: AdminResponse = {
      id: admin.userId,
      email: admin.email,
      name: admin.employeesDetail?.firstName ?? "",
      isActive,
      createdAt: admin.createdAt
    };

    return { admin: adminResponse, token };
  }

  static async createAdmin(adminData: {
  email: string;
  name: string;
  lastName?: string;
  password: string;
}): Promise<AdminResponse> {
  const { email, name, lastName = "", password } = adminData;

  const existingAdmin = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (existingAdmin) throw new Error("Admin with this email already exists");

  const hashedPassword = await bcrypt.hash(password, ENV.BCRYPT_SALT_ROUNDS);

  const admin = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      passwordHash: hashedPassword,
      role: "admin",
      uniqueId: crypto.randomUUID(),

      employeesDetail: {
        create: {
          firstName: name,
          lastName: lastName,
          isActive: true
        }
      }
    },

    include: {
      employeesDetail: true // ✅ FIXED
    }
  });

  return {
    id: admin.userId,
    email: admin.email,
    name: admin.employeesDetail?.firstName ?? "",
    isActive: admin.employeesDetail?.isActive ?? true,
    createdAt: admin.createdAt,
  };
}


  static async getAdminById(adminId: number): Promise<AdminResponse | null> {
    const admin = await prisma.user.findUnique({
      where: { userId: adminId },
      include: { employeesDetail: true } // FIXED
    });

    if (!admin) return null;

    return {
      id: admin.userId,
      email: admin.email,
      name: admin.employeesDetail?.firstName ?? "",
      isActive: admin.employeesDetail?.isActive ?? true,
      createdAt: admin.createdAt,
    };
  }

  static async verifyAdmin(adminId: number): Promise<boolean> {
    const admin = await prisma.user.findUnique({
      where: { userId: adminId },
      include: { employeesDetail: true } // FIXED
    });

    return admin?.employeesDetail?.isActive ?? false;
  }
}
