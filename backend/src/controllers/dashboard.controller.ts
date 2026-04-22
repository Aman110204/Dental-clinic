import { Request, Response, NextFunction } from "express";
import * as dashboardService from "../services/dashboard.service";

export const getDashboardStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const clinicId = req.clinicId as string;
    const stats = await dashboardService.getDashboardStats(clinicId);
    res.json({ data: stats });
  } catch (err) { next(err); }
};

export const getRecentAppointments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const clinicId = req.clinicId as string;
    const appointments = await dashboardService.getRecentAppointments(clinicId);
    res.json({ data: appointments });
  } catch (err) { next(err); }
};

export const getRevenueOverview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const clinicId = req.clinicId as string;
    const { period } = req.query;
    const revenue = await dashboardService.getRevenueOverview(clinicId, (period as string) || "monthly");
    res.json({ data: revenue });
  } catch (err) { next(err); }
};

export const getTodaySchedule = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const clinicId = req.clinicId as string;
    const schedule = await dashboardService.getTodaySchedule(clinicId);
    res.json({ data: schedule });
  } catch (err) { next(err); }
};
