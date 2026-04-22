import { Request, Response, NextFunction } from "express";
import * as treatmentService from "../services/treatment.service";

export const getTreatments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const clinicId = req.clinicId as string;
    const treatments = await treatmentService.getTreatments(clinicId);
    res.json({ data: treatments });
  } catch (err) { next(err); }
};

export const getTreatmentById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const treatment = await treatmentService.getTreatmentById(id);
    if (!treatment) return res.status(404).json({ error: "Treatment not found" });
    res.json({ data: treatment });
  } catch (err) { next(err); }
};

export const createTreatment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const clinicId = req.clinicId as string;
    const treatment = await treatmentService.createTreatment({ ...req.body, clinicId });
    res.status(201).json({ data: treatment });
  } catch (err) { next(err); }
};

export const updateTreatment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const treatment = await treatmentService.updateTreatment(id, req.body);
    res.json({ data: treatment });
  } catch (err) { next(err); }
};

export const deleteTreatment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await treatmentService.deleteTreatment(id);
    res.json({ message: "Treatment deleted successfully" });
  } catch (err) { next(err); }
};
