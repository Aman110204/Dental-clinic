import { Router } from "express";
import * as c from "../../controllers/super.controller";

const router = Router();

router.get("/",             c.getAllClinics);
router.get("/:id",          c.getClinicById);
router.get("/:id/stats",    c.getClinicStats);
router.patch("/:id/status", c.updateClinicStatus);

export default router;
