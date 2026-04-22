import { Router } from "express";
import * as c from "../../controllers/doctor.controller";

const router = Router();

router.get("/",      c.getDoctors);
router.get("/:id",   c.getDoctorById);
router.post("/",     c.createDoctor);
router.patch("/:id", c.updateDoctor);
router.delete("/:id",c.deleteDoctor);

export default router;
