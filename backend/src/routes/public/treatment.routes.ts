import { Router } from "express";
import prisma from "../../lib/prisma";

const router = Router();

// GET /api/public/treatments?clinicId=xxx
router.get("/", async (req, res, next) => {
  try {
    const { clinicId } = req.query;
    const treatments = await prisma.treatment.findMany({
      where: {
        isActive: true,
        ...(clinicId ? { clinicId: String(clinicId) } : {}),
      },
      orderBy: { name: "asc" },
    });
    res.json({ data: treatments });
  } catch (err) { next(err); }
});

// GET /api/public/treatments/:id
router.get("/:id", async (req, res, next) => {
  try {
    const treatment = await prisma.treatment.findUnique({ where: { id: req.params.id } });
    if (!treatment) return res.status(404).json({ error: "Treatment not found" });
    res.json({ data: treatment });
  } catch (err) { next(err); }
});

export default router;
