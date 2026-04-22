import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// Extend Express Request with our fields
declare global {
  namespace Express {
    interface Request {
      userId?:   string;
      clinicId?: string;
      role?:     string;
    }
  }
}

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.slice(7);

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    req.userId   = decoded.sub;
    req.clinicId = decoded.clinicId;
    req.role     = decoded.role;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};
