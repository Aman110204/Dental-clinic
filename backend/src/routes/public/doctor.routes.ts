import { Router } from "express";
import prisma from "../../lib/prisma";

const router = Router();

// GET /api/public/doctors?clinicId=xxx
router.get("/", async (req, res, next) => {
  try {
    const { clinicId } = req.query;
    const doctors = await prisma.doctor.findMany({
      where: {
        isActive: true,
        ...(clinicId ? { clinicId: String(clinicId) } : {}),
      },
      orderBy: { name: "asc" },
    });
    res.json({ data: doctors });
  } catch (err) { next(err); }
});

// GET /api/public/doctors/:id
router.get("/:id", async (req, res, next) => {
  try {
    const doctor = await prisma.doctor.findUnique({ where: { id: req.params.id } });
    if (!doctor) return res.status(404).json({ error: "Doctor not found" });
    res.json({ data: doctor });
  } catch (err) { next(err); }
});

export default router;
