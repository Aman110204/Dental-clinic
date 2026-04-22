import prisma from "../lib/prisma";

export const getAllClinics = async () => {
  return prisma.clinic.findMany({
    select: { id: true, name: true, email: true, phone: true, status: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
};

export const getClinicById = async (id: string) => {
  return prisma.clinic.findUnique({
    where:  { id },
    select: { id: true, name: true, email: true, phone: true, address: true, status: true, createdAt: true },
  });
};

export const getClinicStats = async (id: string) => {
  const [totalPatients, totalAppointments, revenueResult, doctors, treatments] = await Promise.all([
    prisma.patient.count({ where: { clinicId: id } }),
    prisma.appointment.count({ where: { clinicId: id } }),
    prisma.payment.aggregate({ where: { clinicId: id, status: "SUCCESS" }, _sum: { amount: true } }),
    prisma.doctor.count({ where: { clinicId: id, isActive: true } }),
    prisma.treatment.count({ where: { clinicId: id, isActive: true } }),
  ]);

  const recentAppointments = await prisma.appointment.findMany({
    where:   { clinicId: id },
    take:    5,
    orderBy: { createdAt: "desc" },
    select: {
      id:          true,
      patientName: true,
      date:        true,
      time:        true,
      status:      true,
      treatment:   { select: { name: true } },
    },
  });

  return {
    totalPatients,
    totalAppointments,
    totalRevenue: revenueResult._sum.amount ?? 0,
    activeDoctors: doctors,
    activeTreatments: treatments,
    recentAppointments,
  };
};

export const updateClinicStatus = async (id: string, status: string) => {
  return prisma.clinic.update({ where: { id }, data: { status } });
};

export const getPlatformAnalytics = async () => {
  const [totalClinics, totalAppointments, totalPatients, revenueResult, clinicsThisMonth] =
    await Promise.all([
      prisma.clinic.count(),
      prisma.appointment.count(),
      prisma.patient.count(),
      prisma.payment.aggregate({ where: { status: "SUCCESS" }, _sum: { amount: true } }),
      prisma.clinic.count({
        where: { createdAt: { gte: new Date(new Date().setDate(1)) } },
      }),
    ]);

  // Revenue by month (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const revenuePoints = await prisma.payment.findMany({
    where:   { status: "SUCCESS", createdAt: { gte: sixMonthsAgo } },
    select:  { amount: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  // Group by month
  const revenueByMonth = new Map<string, number>();
  revenuePoints.forEach(p => {
    const key = p.createdAt.toISOString().slice(0, 7); // YYYY-MM
    revenueByMonth.set(key, (revenueByMonth.get(key) ?? 0) + p.amount);
  });

  // Top 5 clinics by appointment count
  const topClinics = await prisma.appointment.groupBy({
    by:      ["clinicId"],
    _count:  { id: true },
    orderBy: { _count: { id: "desc" } },
    take: 5,
  });

  const topClinicIds = topClinics.map(c => c.clinicId);
  const topClinicNames = await prisma.clinic.findMany({
    where:  { id: { in: topClinicIds } },
    select: { id: true, name: true },
  });
  const nameMap = new Map(topClinicNames.map(c => [c.id, c.name]));

  return {
    totalClinics,
    totalAppointments,
    totalPatients,
    totalRevenue:     revenueResult._sum.amount ?? 0,
    clinicsThisMonth,
    revenueByMonth:   Array.from(revenueByMonth.entries()).map(([month, amount]) => ({ month, amount })),
    topClinics: topClinics.map(c => ({
      clinicId: c.clinicId,
      name:     nameMap.get(c.clinicId) ?? "Unknown",
      count:    c._count.id,
    })),
  };
};

export const getAllPayments = async (filters: {
  status?: string;
  from?:   string;
  to?:     string;
}) => {
  const { status, from, to } = filters;
  return prisma.payment.findMany({
    where: {
      ...(status && { status }),
      ...(from && to && { createdAt: { gte: new Date(from), lte: new Date(to) } }),
    },
    include: {
      appointment: {
        select: {
          patientName: true,
          treatment:   { select: { name: true } },
        },
      },
      clinic: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
};
