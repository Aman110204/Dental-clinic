import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma";

const JWT_SECRET             = process.env.JWT_SECRET!;
const JWT_REFRESH_SECRET     = process.env.JWT_REFRESH_SECRET!;
const JWT_EXPIRES_IN         = (process.env.JWT_EXPIRES_IN         || "15m") as string;
const JWT_REFRESH_EXPIRES_IN = (process.env.JWT_REFRESH_EXPIRES_IN || "7d")  as string;

// Email that gets SUPER_ADMIN role — override via env in production
const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL || "super@dentalhub.com";

const signAccess  = (payload: object) =>
  jwt.sign(payload, JWT_SECRET,         { expiresIn: JWT_EXPIRES_IN         as any });
const signRefresh = (payload: object) =>
  jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN as any });

const resolveRole = (email: string) =>
  email === SUPER_ADMIN_EMAIL ? "SUPER_ADMIN" : "CLINIC_ADMIN";

// POST /api/auth/register
export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { clinicName, email, password, phone } = req.body;
    const exists = await prisma.clinic.findUnique({ where: { email } });
    if (exists) return res.status(409).json({ error: "Email already registered" });

    const passwordHash = await bcrypt.hash(password, 12);
    const clinic = await prisma.clinic.create({
      data: { name: clinicName, email, passwordHash, phone },
    });

    const role    = resolveRole(email);
    const payload = { sub: clinic.id, role, clinicId: clinic.id };
    res.status(201).json({
      accessToken:  signAccess(payload),
      refreshToken: signRefresh(payload),
      clinic: { id: clinic.id, name: clinic.name, email: clinic.email },
    });
  } catch (err) { next(err); }
};

// POST /api/auth/login
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const clinic = await prisma.clinic.findUnique({ where: { email } });
    if (!clinic) return res.status(401).json({ error: "Invalid credentials" });

    if (clinic.status !== "ACTIVE")
      return res.status(403).json({ error: "Clinic account is inactive or suspended" });

    const valid = await bcrypt.compare(password, clinic.passwordHash);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });

    const role    = resolveRole(email);
    const payload = { sub: clinic.id, role, clinicId: clinic.id };
    res.json({
      accessToken:  signAccess(payload),
      refreshToken: signRefresh(payload),
      clinic: { id: clinic.id, name: clinic.name, email: clinic.email },
    });
  } catch (err) { next(err); }
};

// POST /api/auth/refresh
export const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    let decoded: any;
    try { decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET); }
    catch { return res.status(401).json({ error: "Invalid or expired refresh token" }); }
    const payload = { sub: decoded.sub, role: decoded.role, clinicId: decoded.clinicId };
    res.json({ accessToken: signAccess(payload) });
  } catch (err) { next(err); }
};

// POST /api/auth/logout
export const logout = (_req: Request, res: Response) => {
  res.json({ message: "Logged out successfully" });
};
