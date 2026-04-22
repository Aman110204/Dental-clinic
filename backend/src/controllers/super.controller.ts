import { Request, Response, NextFunction } from "express";
import * as superService from "../services/super.service";

export const getAllClinics = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ data: await superService.getAllClinics() });
  } catch (err) { next(err); }
};

export const getClinicById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const clinic = await superService.getClinicById(req.params.id);
    if (!clinic) return res.status(404).json({ error: "Clinic not found" });
    res.json({ data: clinic });
  } catch (err) { next(err); }
};

export const getClinicStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ data: await superService.getClinicStats(req.params.id) });
  } catch (err) { next(err); }
};

export const updateClinicStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const clinic = await superService.updateClinicStatus(req.params.id, req.body.status);
    res.json({ data: clinic });
  } catch (err) { next(err); }
};

export const getPlatformAnalytics = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ data: await superService.getPlatformAnalytics() });
  } catch (err) { next(err); }
};

export const getAllPayments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, from, to } = req.query;
    const payments = await superService.getAllPayments({
      status: status as string | undefined,
      from:   from   as string | undefined,
      to:     to     as string | undefined,
    });
    res.json({ data: payments });
  } catch (err) { next(err); }
};
