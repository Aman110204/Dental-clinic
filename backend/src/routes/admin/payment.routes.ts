import { Router } from "express";
import * as c from "../../controllers/payment.controller";

const router = Router();

router.get("/",             c.getPayments);
router.get("/summary",      c.getPaymentSummary);
router.get("/:id",          c.getPaymentById);
router.patch("/:id/status", c.updatePaymentStatus);

export default router;
