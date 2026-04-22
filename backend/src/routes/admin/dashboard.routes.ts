import { Router } from "express";
import * as c from "../../controllers/dashboard.controller";

const router = Router();

router.get("/stats",    c.getDashboardStats);
router.get("/recent",   c.getRecentAppointments);
router.get("/revenue",  c.getRevenueOverview);
router.get("/schedule", c.getTodaySchedule);

export default router;
