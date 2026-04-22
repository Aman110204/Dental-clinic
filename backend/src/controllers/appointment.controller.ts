import { Request, Response, NextFunction } from "express";
import * as appointmentService from "../services/appointment.service";

export const getAppointments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, date } = req.query;
    const clinicId = req.clinicId as string;
    const appointments = await appointmentService.getAppointments({
      clinicId,
      status: status as string | undefined,
      date: date as string | undefined,
    });
    res.json({ data: appointments });
  } catch (err) { next(err); }
};

export const getAppointmentById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const appointment = await appointmentService.getAppointmentById(id);
    if (!appointment) return res.status(404).json({ error: "Appointment not found" });
    res.json({ data: appointment });
  } catch (err) { next(err); }
};

export const updateAppointmentStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const updated = await appointmentService.updateAppointmentStatus(id, status);
    res.json({ data: updated });
  } catch (err) { next(err); }
};

export const deleteAppointment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await appointmentService.deleteAppointment(id);
    res.json({ message: "Appointment deleted successfully" });
  } catch (err) { next(err); }
};
