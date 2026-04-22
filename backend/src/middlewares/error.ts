import { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  const isDev = process.env.NODE_ENV === "development";

  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
    return res.status(404).json({ error: "Record not found" });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    return res.status(409).json({ error: "Resource already exists" });
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    return res.status(400).json({ error: "Invalid data provided" });
  }

  if (err instanceof Error) {
    return res.status(500).json({
      error: "Internal server error",
      ...(isDev && { message: err.message, stack: err.stack }),
    });
  }

  return res.status(500).json({ error: "Unknown error occurred" });
};
