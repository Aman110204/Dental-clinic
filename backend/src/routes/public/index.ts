import { Router } from "express";
import bookingRoutes   from "./booking.routes";
import clinicRoutes    from "./clinic.routes";
import doctorRoutes    from "./doctor.routes";
import paymentRoutes   from "./payment.routes";
import reviewRoutes    from "./review.routes";
import treatmentRoutes from "./treatment.routes";

const router = Router();

router.use("/booking",    bookingRoutes);
router.use("/clinic",     clinicRoutes);
router.use("/doctors",    doctorRoutes);
router.use("/payment",    paymentRoutes);
router.use("/reviews",    reviewRoutes);
router.use("/treatments", treatmentRoutes);

export default router;
