import { Request, Response, NextFunction } from "express";
import * as patientService from "../services/patient.service";

export const getPatients = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const clinicId = req.clinicId as string;
    const { search } = req.query;
    const patients = await patientService.getPatients(clinicId, search as string | undefined);
    res.json({ data: patients });
  } catch (err) { next(err); }
};

export const getPatientById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const patient = await patientService.getPatientById(id);
    if (!patient) return res.status(404).json({ error: "Patient not found" });
    res.json({ data: patient });
  } catch (err) { next(err); }
};

export const getPatientHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const history = await patientService.getPatientHistory(id);
    res.json({ data: history });
  } catch (err) { next(err); }
};

export const updatePatient = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const patient = await patientService.updatePatient(id, req.body);
    res.json({ data: patient });
  } catch (err) { next(err); }
};

export const deletePatient = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await patientService.deletePatient(id);
    res.json({ message: "Patient deleted successfully" });
  } catch (err) { next(err); }
};
