import { Router } from "express";
import * as c from "../../controllers/patient.controller";

const router = Router();

router.get("/",            c.getPatients);
router.get("/:id",         c.getPatientById);
router.get("/:id/history", c.getPatientHistory);
router.patch("/:id",       c.updatePatient);
router.delete("/:id",      c.deletePatient);

export default router;
