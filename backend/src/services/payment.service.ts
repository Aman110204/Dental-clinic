import crypto from "crypto";
import Razorpay from "razorpay";
import prisma from "../lib/prisma";

// ── Razorpay client (lazy-init so tests don't require keys) ──
let _rzp: Razorpay | null = null;

function getRazorpay(): Razorpay {
  if (!_rzp) {
    const key_id     = process.env.RAZORPAY_KEY_ID;
    const key_secret = process.env.RAZORPAY_KEY_SECRET;
    if (!key_id || !key_secret) {
      throw new Error("RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be set in .env");
    }
    _rzp = new Razorpay({ key_id, key_secret });
  }
  return _rzp;
}

// ── Create Razorpay order ─────────────────────────────────────
// Called before the checkout popup opens.
// Returns the orderId the frontend passes to Razorpay.
export const createRazorpayOrder = async (appointmentId: string) => {
  const appointment = await prisma.appointment.findUnique({
    where:  { id: appointmentId },
    select: { id: true, clinicId: true, treatment: { select: { price: true } } },
  });
  if (!appointment) throw new Error("Appointment not found");

  const amountPaise = Math.round((appointment.treatment?.price ?? 0) * 100); // Razorpay uses paise

  const order = await getRazorpay().orders.create({
    amount:   amountPaise,
    currency: "INR",
    receipt:  `appt_${appointmentId.slice(-8)}`,
    notes:    { appointmentId },
  });

  // Persist the order ID on the payment record (create PENDING record if not exists)
  await prisma.payment.upsert({
    where:  { appointmentId },
    update: { razorpayOrderId: order.id },
    create: {
      clinicId:       appointment.clinicId,
      appointmentId,
      amount:         appointment.treatment?.price ?? 0,
      status:         "PENDING",
      method:         "ONLINE",
      razorpayOrderId: order.id,
    },
  });

  return {
    orderId:  order.id,
    amount:   amountPaise,
    currency: "INR",
    keyId:    process.env.RAZORPAY_KEY_ID!,
  };
};

// ── Verify Razorpay payment signature ────────────────────────
// Called after the customer completes payment in the popup.
export const verifyRazorpayPayment = async (data: {
  appointmentId:    string;
  razorpayOrderId:  string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}) => {
  const { appointmentId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = data;

  // HMAC-SHA256 verification
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  if (expectedSignature !== razorpaySignature) {
    throw new Error("Payment verification failed — invalid signature");
  }

  // Mark payment SUCCESS and update appointment status
  const [payment] = await prisma.$transaction([
    prisma.payment.update({
      where:  { appointmentId },
      data: {
        status:            "SUCCESS",
        razorpayPaymentId,
        razorpaySignature,
      },
    }),
    prisma.appointment.update({
      where: { id: appointmentId },
      data:  { status: "CONFIRMED" },
    }),
  ]);

  return { appointmentId, paymentId: payment.id, status: "SUCCESS" };
};

// ── Create AT_CLINIC payment record ──────────────────────────
// Called when patient chooses to pay at the clinic.
// No Razorpay involved — just track a PENDING payment record.
export const createAtClinicPayment = async (appointmentId: string) => {
  const appointment = await prisma.appointment.findUnique({
    where:  { id: appointmentId },
    select: { clinicId: true, treatment: { select: { price: true } } },
  });
  if (!appointment) throw new Error("Appointment not found");

  return prisma.payment.upsert({
    where:  { appointmentId },
    update: { status: "PENDING", method: "AT_CLINIC" },
    create: {
      clinicId:      appointment.clinicId,
      appointmentId,
      amount:        appointment.treatment?.price ?? 0,
      status:        "PENDING",
      method:        "AT_CLINIC",
    },
  });
};

// ── Existing admin functions (unchanged) ──────────────────────

export const getPayments = async (filters: {
  clinicId: string;
  status?: string;
  from?: string;
  to?: string;
}) => {
  const { clinicId, status, from, to } = filters;
  return prisma.payment.findMany({
    where: {
      clinicId,
      ...(status && { status }),
      ...(from && to && {
        createdAt: { gte: new Date(from), lte: new Date(to) },
      }),
    },
    include: {
      appointment: {
        select: {
          patientName: true,
          date:        true,
          time:        true,
          treatment:   { select: { name: true } },
          doctor:      { select: { name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};

export const getPaymentById = async (id: string) => {
  return prisma.payment.findUnique({
    where:   { id },
    include: { appointment: true },
  });
};

export const updatePaymentStatus = async (id: string, status: string) => {
  return prisma.payment.update({ where: { id }, data: { status } });
};

export const getPaymentSummary = async (clinicId: string) => {
  const [total, pending, success] = await Promise.all([
    prisma.payment.aggregate({ where: { clinicId }, _sum: { amount: true } }),
    prisma.payment.count({ where: { clinicId, status: "PENDING" } }),
    prisma.payment.count({ where: { clinicId, status: "SUCCESS" } }),
  ]);
  return {
    totalRevenue: total._sum.amount || 0,
    pendingCount: pending,
    successCount: success,
  };
};
