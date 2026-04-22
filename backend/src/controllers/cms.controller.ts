import { Request, Response, NextFunction } from "express";
import * as cmsService from "../services/cms.service";

// GET /api/admin/cms  — all pages OR single page
export const getCmsContent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const clinicId = req.clinicId as string;
    const { page } = req.query;
    if (page) {
      const content = await cmsService.getCmsContent(clinicId, page as string);
      return res.json({ data: content });
    }
    const all = await cmsService.getAllCmsContent(clinicId);
    res.json({ data: all });
  } catch (err) { next(err); }
};

export const updateHomePage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const content = await cmsService.updateHomePage(req.clinicId as string, req.body);
    res.json({ data: content });
  } catch (err) { next(err); }
};

export const updateTreatmentPage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const content = await cmsService.updateTreatmentPage(req.clinicId as string, req.body);
    res.json({ data: content });
  } catch (err) { next(err); }
};

export const updateDoctorPage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const content = await cmsService.updateDoctorPage(req.clinicId as string, req.body);
    res.json({ data: content });
  } catch (err) { next(err); }
};

export const updateAboutPage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const content = await cmsService.updateAboutPage(req.clinicId as string, req.body);
    res.json({ data: content });
  } catch (err) { next(err); }
};

export const updateContactPage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const content = await cmsService.updateContactPage(req.clinicId as string, req.body);
    res.json({ data: content });
  } catch (err) { next(err); }
};

// Reviews section meta only (no adding reviews from admin)
export const updateReviewsMeta = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await cmsService.updateReviewsMeta(req.clinicId as string, req.body);
    res.json({ data: result });
  } catch (err) { next(err); }
};

// Approve a patient-submitted review
export const approveReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await cmsService.approveReview(req.clinicId as string, req.params.reviewId);
    res.json({ data: result });
  } catch (err) { next(err); }
};

// Delete a review
export const deleteReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await cmsService.deleteReview(req.clinicId as string, req.params.reviewId);
    res.json({ message: "Review deleted" });
  } catch (err) { next(err); }
};
