import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate";
import { authorize }    from "../../middlewares/authorize";
import analyticsRoutes  from "./analytics.routes";
import appointmentRoutes from "./appointment.routes";
import cmsRoutes         from "./cms.routes";
import dashboardRoutes   from "./dashboard.routes";
import doctorRoutes      from "./doctor.routes";
import patientRoutes     from "./patient.routes";
import paymentRoutes     from "./payment.routes";
import treatmentRoutes   from "./treatment.routes";

const router = Router();

router.use(authenticate, authorize("CLINIC_ADMIN", "SUPER_ADMIN"));

router.use("/analytics",    analyticsRoutes);
router.use("/appointments", appointmentRoutes);
router.use("/cms",          cmsRoutes);
router.use("/dashboard",    dashboardRoutes);
router.use("/doctors",      doctorRoutes);
router.use("/patients",     patientRoutes);
router.use("/payments",     paymentRoutes);
router.use("/treatments",   treatmentRoutes);

export default router;
