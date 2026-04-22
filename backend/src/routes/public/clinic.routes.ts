import { Router } from "express";
import prisma from "../../lib/prisma";

const router = Router();

// GET /api/public/clinic/:id
router.get("/:id", async (req, res, next) => {
  try {
    const clinic = await prisma.clinic.findUnique({
      where:  { id: req.params.id },
      select: { id: true, name: true, email: true, phone: true, address: true, status: true },
    });
    if (!clinic) return res.status(404).json({ error: "Clinic not found" });
    res.json({ data: clinic });
  } catch (err) { next(err); }
});

// GET /api/public/clinic/:id/cms?page=home
router.get("/:id/cms", async (req, res, next) => {
  try {
    const { page } = req.query;
    const content = await prisma.cmsContent.findFirst({
      where: {
        clinicId: req.params.id,
        ...(page ? { page: String(page) as any } : {}),
      },
    });
    res.json({ data: content ?? {} });
  } catch (err) { next(err); }
});

export default router;
