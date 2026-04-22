import { Request, Response, NextFunction } from "express";
import * as analyticsService from "../services/analytics.service";

const period = (req: Request) => (req.query.period as string) || "30d";

export const getRevenueOverTime = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getRevenueOverTime(req.clinicId!, period(req));
    res.json({ data });
  } catch (err) { next(err); }
};

export const getAppointmentsByStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getAppointmentsByStatus(req.clinicId!, period(req));
    res.json({ data });
  } catch (err) { next(err); }
};

export const getAppointmentsTrend = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getAppointmentsTrend(req.clinicId!, period(req));
    res.json({ data });
  } catch (err) { next(err); }
};

export const getTopTreatmentsByBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getTopTreatmentsByBookings(req.clinicId!, period(req));
    res.json({ data });
  } catch (err) { next(err); }
};

export const getTopTreatmentsByRevenue = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getTopTreatmentsByRevenue(req.clinicId!, period(req));
    res.json({ data });
  } catch (err) { next(err); }
};

export const getPatientGrowth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getPatientGrowth(req.clinicId!, period(req));
    res.json({ data });
  } catch (err) { next(err); }
};

export const getDoctorUtilization = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getDoctorUtilization(req.clinicId!, period(req));
    res.json({ data });
  } catch (err) { next(err); }
};

export const getPaymentMethodSplit = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getPaymentMethodSplit(req.clinicId!, period(req));
    res.json({ data });
  } catch (err) { next(err); }
};
