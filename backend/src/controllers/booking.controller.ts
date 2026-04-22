import { Request, Response, NextFunction } from "express";
import * as bookingService from "../services/booking.service";

export const getTreatments = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const treatments = await bookingService.getTreatments();
    res.json({ data: treatments });
  } catch (err) { next(err); }
};

export const getDoctors = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { treatmentId } = req.query;
    const doctors = await bookingService.getDoctors(treatmentId as string | undefined);
    res.json({ data: doctors });
  } catch (err) { next(err); }
};

export const getSlots = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { doctorId, date } = req.query;
    const slots = await bookingService.getAvailableSlots(doctorId as string, date as string);
    res.json({ data: slots });
  } catch (err) { next(err); }
};

export const createAppointment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await bookingService.createAppointment(req.body);
    res.status(201).json({ data: result });
  } catch (err) { next(err); }
};

export const getBookingSummary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const summary = await bookingService.getBookingSummary(id);
    if (!summary) return res.status(404).json({ error: "Booking not found" });
    res.json({ data: summary });
  } catch (err) { next(err); }
};
