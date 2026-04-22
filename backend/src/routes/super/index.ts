import { Router } from "express";
import analyticsRoutes from "./analytics.routes";
import clinicRoutes from "./clinic.routes";
import paymentRoutes from "./payment.routes";
import { authenticate } from "../../middlewares/authenticate";
import { authorize } from "../../middlewares/authorize";

const router = Router();

router.use(authenticate, authorize("SUPER_ADMIN"));

router.use("/analytics", analyticsRoutes);
router.use("/clinics", clinicRoutes);
router.use("/payments", paymentRoutes);

export default router;
