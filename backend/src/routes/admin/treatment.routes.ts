import { Router } from "express";
import * as c from "../../controllers/treatment.controller";

const router = Router();

router.get("/",      c.getTreatments);
router.get("/:id",   c.getTreatmentById);
router.post("/",     c.createTreatment);
router.patch("/:id", c.updateTreatment);
router.delete("/:id",c.deleteTreatment);

export default router;
