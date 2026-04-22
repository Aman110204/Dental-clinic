import { Router } from "express";
import { z } from "zod";
import { validate } from "../../middlewares/validate";
import * as bookingController from "../../controllers/booking.controller";

const router = Router();

// cuid looks like: clxxxxxxxxxxxxxxxxxxx (not a UUID)
const cuid = z.string().min(15).max(32);

router.get("/treatments", bookingController.getTreatments);
router.get("/doctors",    bookingController.getDoctors);

const slotsSchema = z.object({
  doctorId: cuid,
  date:     z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
});
router.get("/slots", validate({ query: slotsSchema }), bookingController.getSlots);

const createAppointmentSchema = z.object({
  treatmentId:   cuid,
  doctorId:      cuid,
  date:          z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time:          z.string().regex(/^\d{2}:\d{2}$/),
  patientName:   z.string().min(2),
  patientEmail:  z.string().email(),
  patientPhone:  z.string().min(10),
  paymentMethod: z.enum(["ONLINE", "AT_CLINIC"]),
});
router.post(
  "/appointments",
  validate({ body: createAppointmentSchema }),
  bookingController.createAppointment
);
router.get("/appointments/:id/confirm", bookingController.getBookingSummary);

export default router;
