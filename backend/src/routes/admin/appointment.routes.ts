import { Router } from "express";
import * as c from "../../controllers/appointment.controller";

const router = Router();

router.get("/",             c.getAppointments);
router.get("/:id",          c.getAppointmentById);
router.patch("/:id/status", c.updateAppointmentStatus);
router.delete("/:id",       c.deleteAppointment);

export default router;
