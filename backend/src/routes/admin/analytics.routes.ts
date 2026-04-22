import { Router } from "express";
import * as c from "../../controllers/analytics.controller";

const router = Router();

router.get("/revenue",             c.getRevenueOverTime);
router.get("/appointments/status", c.getAppointmentsByStatus);
router.get("/appointments/trend",  c.getAppointmentsTrend);
router.get("/treatments/bookings", c.getTopTreatmentsByBookings);
router.get("/treatments/revenue",  c.getTopTreatmentsByRevenue);
router.get("/patients/growth",     c.getPatientGrowth);
router.get("/doctors/utilization", c.getDoctorUtilization);
router.get("/payments/split",      c.getPaymentMethodSplit);

export default router;
