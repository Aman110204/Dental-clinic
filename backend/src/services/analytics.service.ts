import prisma from "../lib/prisma";

// ── Date range helper ─────────────────────────────────────────
function getFromDate(period: string): Date {
  const from = new Date();
  if      (period === "7d")  from.setDate(from.getDate() - 7);
  else if (period === "30d") from.setDate(from.getDate() - 30);
  else if (period === "90d") from.setDate(from.getDate() - 90);
  else if (period === "1y")  from.setFullYear(from.getFullYear() - 1);
  else                       from.setDate(from.getDate() - 30); // default 30d
  return from;
}

// ── 1. Revenue over time ──────────────────────────────────────
// Returns daily revenue points for the period
export const getRevenueOverTime = async (clinicId: string, period: string) => {
  const from = getFromDate(period);

  const payments = await prisma.payment.findMany({
    where:   { clinicId, status: "SUCCESS", createdAt: { gte: from } },
    select:  { amount: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  // Group by date string YYYY-MM-DD
  const map = new Map<string, number>();
  payments.forEach(p => {
    const day = p.createdAt.toISOString().slice(0, 10);
    map.set(day, (map.get(day) ?? 0) + p.amount);
  });

  return Array.from(map.entries()).map(([date, amount]) => ({ date, amount }));
};

// ── 2. Appointment status breakdown ──────────────────────────
export const getAppointmentsByStatus = async (clinicId: string, period: string) => {
  const from = getFromDate(period);

  const rows = await prisma.appointment.groupBy({
    by:    ["status"],
    where: { clinicId, createdAt: { gte: from } },
    _count: { id: true },
  });

  return rows.map(r => ({ status: r.status, count: r._count.id }));
};

// ── 3. Appointments over time (monthly trend) ─────────────────
export const getAppointmentsTrend = async (clinicId: string, period: string) => {
  const from = getFromDate(period);

  const appointments = await prisma.appointment.findMany({
    where:   { clinicId, createdAt: { gte: from } },
    select:  { createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  const map = new Map<string, number>();
  appointments.forEach(a => {
    const day = a.createdAt.toISOString().slice(0, 10);
    map.set(day, (map.get(day) ?? 0) + 1);
  });

  return Array.from(map.entries()).map(([date, count]) => ({ date, count }));
};

// ── 4. Top treatments by bookings ─────────────────────────────
export const getTopTreatmentsByBookings = async (clinicId: string, period: string) => {
  const from = getFromDate(period);

  const rows = await prisma.appointment.groupBy({
    by:    ["treatmentId"],
    where: { clinicId, createdAt: { gte: from } },
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
    take: 8,
  });

  // Resolve treatment names
  const ids = rows.map(r => r.treatmentId);
  const treatments = await prisma.treatment.findMany({
    where:  { id: { in: ids } },
    select: { id: true, name: true },
  });
  const nameMap = new Map(treatments.map(t => [t.id, t.name]));

  return rows.map(r => ({
    treatmentId: r.treatmentId,
    name:        nameMap.get(r.treatmentId) ?? "Unknown",
    count:       r._count.id,
  }));
};

// ── 5. Top treatments by revenue ─────────────────────────────
export const getTopTreatmentsByRevenue = async (clinicId: string, period: string) => {
  const from = getFromDate(period);

  // Join payment → appointment → treatment
  const payments = await prisma.payment.findMany({
    where: { clinicId, status: "SUCCESS", createdAt: { gte: from } },
    select: {
      amount: true,
      appointment: { select: { treatmentId: true } },
    },
  });

  const map = new Map<string, number>();
  payments.forEach(p => {
    const tid = p.appointment?.treatmentId;
    if (!tid) return;                          // guard: deleted treatment or orphan payment
    map.set(tid, (map.get(tid) ?? 0) + p.amount);
  });

  const ids = Array.from(map.keys());
  const treatments = await prisma.treatment.findMany({
    where:  { id: { in: ids } },
    select: { id: true, name: true },
  });
  const nameMap = new Map(treatments.map(t => [t.id, t.name]));

  return Array.from(map.entries())
    .map(([id, revenue]) => ({ treatmentId: id, name: nameMap.get(id) ?? "Unknown", revenue }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8);
};

// ── 6. Patient registrations over time ────────────────────────
export const getPatientGrowth = async (clinicId: string, period: string) => {
  const from = getFromDate(period);

  const patients = await prisma.patient.findMany({
    where:   { clinicId, createdAt: { gte: from } },
    select:  { createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  const map = new Map<string, number>();
  patients.forEach(p => {
    const day = p.createdAt.toISOString().slice(0, 10);
    map.set(day, (map.get(day) ?? 0) + 1);
  });

  return Array.from(map.entries()).map(([date, count]) => ({ date, count }));
};

// ── 7. Doctor utilization ─────────────────────────────────────
export const getDoctorUtilization = async (clinicId: string, period: string) => {
  const from = getFromDate(period);

  const rows = await prisma.appointment.groupBy({
    by:    ["doctorId"],
    where: { clinicId, createdAt: { gte: from } },
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
  });

  const ids = rows.map(r => r.doctorId);
  const doctors = await prisma.doctor.findMany({
    where:  { id: { in: ids } },
    select: { id: true, name: true, specialization: true },
  });
  const docMap = new Map(doctors.map(d => [d.id, d]));

  return rows.map(r => ({
    doctorId:       r.doctorId,
    name:           docMap.get(r.doctorId)?.name           ?? "Unknown",
    specialization: docMap.get(r.doctorId)?.specialization ?? "",
    count:          r._count.id,
  }));
};

// ── 8. Payment method split ───────────────────────────────────
export const getPaymentMethodSplit = async (clinicId: string, period: string) => {
  const from = getFromDate(period);

  const rows = await prisma.payment.groupBy({
    by:    ["method"],
    where: { clinicId, createdAt: { gte: from } },
    _count: { id: true },
    _sum:   { amount: true },
  });

  return rows.map(r => ({
    method:  r.method,
    count:   r._count.id,
    revenue: r._sum.amount ?? 0,
  }));
};
