import { Router } from "express";
import { z } from "zod";
import { validate } from "../../middlewares/validate";
import * as paymentController from "../../controllers/payment.controller";

const router = Router();

const cuid = z.string().min(15).max(32);

// POST /api/public/payment/order — create Razorpay order before checkout opens
router.post(
  "/order",
  validate({ body: z.object({ appointmentId: cuid }) }),
  paymentController.createOrder
);

// POST /api/public/payment/verify — called after Razorpay checkout succeeds
router.post(
  "/verify",
  validate({
    body: z.object({
      appointmentId:     cuid,
      razorpayOrderId:   z.string().min(1),
      razorpayPaymentId: z.string().min(1),
      razorpaySignature: z.string().min(1),
    }),
  }),
  paymentController.verifyPayment
);

// POST /api/public/payment/at-clinic — records AT_CLINIC payment intent
router.post(
  "/at-clinic",
  validate({ body: z.object({ appointmentId: cuid }) }),
  paymentController.recordAtClinicPayment
);

export default router;
