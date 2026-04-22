import { Request, Response, NextFunction } from "express";
import * as doctorService from "../services/doctor.service";

export const getDoctors = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const clinicId = req.clinicId as string;
    const doctors = await doctorService.getDoctors(clinicId);
    res.json({ data: doctors });
  } catch (err) { next(err); }
};

export const getDoctorById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const doctor = await doctorService.getDoctorById(id);
    if (!doctor) return res.status(404).json({ error: "Doctor not found" });
    res.json({ data: doctor });
  } catch (err) { next(err); }
};

export const createDoctor = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const clinicId = req.clinicId as string;
    const doctor = await doctorService.createDoctor({ ...req.body, clinicId });
    res.status(201).json({ data: doctor });
  } catch (err) { next(err); }
};

export const updateDoctor = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const doctor = await doctorService.updateDoctor(id, req.body);
    res.json({ data: doctor });
  } catch (err) { next(err); }
};

export const deleteDoctor = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await doctorService.deleteDoctor(id);
    res.json({ message: "Doctor deleted successfully" });
  } catch (err) { next(err); }
};
