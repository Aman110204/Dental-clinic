import { Router } from "express";
import prisma from "../../lib/prisma";

const router = Router();

// GET /api/public/reviews?clinicId=xxx
// Returns only approved reviews for the website
router.get("/", async (req, res, next) => {
  try {
    const { clinicId } = req.query;
    if (!clinicId) return res.status(400).json({ error: "clinicId is required" });

    const doc = await prisma.cmsContent.findFirst({
      where: { clinicId: String(clinicId), page: "reviews" },
    });

    const content = doc?.content as any ?? {};
    const approved = (content.reviews ?? []).filter((r: any) => r.approved !== false);
    res.json({ data: approved });
  } catch (err) { next(err); }
});

// POST /api/public/reviews?clinicId=xxx
// Patient submits a new review — stored as pending (approved: false) until admin approves
router.post("/", async (req, res, next) => {
  try {
    const { clinicId } = req.query;
    if (!clinicId) return res.status(400).json({ error: "clinicId is required" });

    const { name, text, rating } = req.body;
    if (!name?.trim() || !text?.trim() || !rating) {
      return res.status(400).json({ error: "name, text, and rating are required" });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: "rating must be between 1 and 5" });
    }

    const cid = String(clinicId);

    const newReview = {
      id:        `r_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name:      String(name).trim().slice(0, 80),
      text:      String(text).trim().slice(0, 600),
      rating:    Number(rating),
      approved:  false,           // pending moderation
      createdAt: new Date().toISOString(),
    };

    // Upsert the reviews CmsContent doc
    const existing = await prisma.cmsContent.findFirst({
      where: { clinicId: cid, page: "reviews" },
    });

    if (existing) {
      const content = existing.content as any ?? {};
      const updated = {
        ...content,
        reviews: [...(content.reviews ?? []), newReview],
      };
      await prisma.cmsContent.update({
        where: { id: existing.id },
        data:  { content: updated },
      });
    } else {
      await prisma.cmsContent.create({
        data: {
          clinicId: cid,
          page:     "reviews",
          content:  { reviews: [newReview] },
        },
      });
    }

    res.status(201).json({ data: { message: "Review submitted successfully. It will appear after approval." } });
  } catch (err) { next(err); }
});

export default router;
