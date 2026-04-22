import { Request, Response, NextFunction } from "express";
import * as paymentService from "../services/payment.service";

// ── Public: create Razorpay order ─────────────────────────────
// POST /api/public/payment/order
export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { appointmentId } = req.body;
    if (!appointmentId) return res.status(400).json({ error: "appointmentId is required" });
    const order = await paymentService.createRazorpayOrder(appointmentId);
    res.json({ data: order });
  } catch (err) { next(err); }
};

// ── Public: verify Razorpay payment ──────────────────────────
// POST /api/public/payment/verify
export const verifyPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { appointmentId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    const result = await paymentService.verifyRazorpayPayment({
      appointmentId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });
    res.json({ data: result });
  } catch (err) { next(err); }
};

// ── Public: record AT_CLINIC payment ─────────────────────────
// POST /api/public/payment/at-clinic
export const recordAtClinicPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { appointmentId } = req.body;
    if (!appointmentId) return res.status(400).json({ error: "appointmentId is required" });
    const payment = await paymentService.createAtClinicPayment(appointmentId);
    res.json({ data: payment });
  } catch (err) { next(err); }
};

// ── Admin: get payments list ──────────────────────────────────
export const getPayments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const clinicId = req.clinicId as string;
    const { status, from, to } = req.query;
    const payments = await paymentService.getPayments({
      clinicId,
      status: status as string | undefined,
      from:   from   as string | undefined,
      to:     to     as string | undefined,
    });
    res.json({ data: payments });
  } catch (err) { next(err); }
};

export const getPaymentById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payment = await paymentService.getPaymentById(req.params.id);
    if (!payment) return res.status(404).json({ error: "Payment not found" });
    res.json({ data: payment });
  } catch (err) { next(err); }
};

export const updatePaymentStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    const payment = await paymentService.updatePaymentStatus(req.params.id, status);
    res.json({ data: payment });
  } catch (err) { next(err); }
};

export const getPaymentSummary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const summary = await paymentService.getPaymentSummary(req.clinicId as string);
    res.json({ data: summary });
  } catch (err) { next(err); }
};
