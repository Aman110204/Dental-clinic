import prisma from "../lib/prisma";

export const getDashboardStats = async (clinicId: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalPatients, totalAppointments, todayAppointments, totalRevenue] = await Promise.all([
    prisma.patient.count({ where: { clinicId } }),
    prisma.appointment.count({ where: { clinicId } }),
    prisma.appointment.count({ where: { clinicId, date: { gte: today } } }),
    prisma.payment.aggregate({ where: { clinicId, status: "SUCCESS" }, _sum: { amount: true } }),
  ]);

  return {
    totalPatients,
    totalAppointments,
    todayAppointments,
    totalRevenue: totalRevenue._sum.amount || 0,
  };
};

export const getRecentAppointments = async (clinicId: string) => {
  return prisma.appointment.findMany({
    where: { clinicId },
    take: 10,
    orderBy: { date: "desc" },
    include: {
      doctor: { select: { name: true } },
      treatment: { select: { name: true } },
    },
  });
};

export const getRevenueOverview = async (clinicId: string, period: string) => {
  const now = new Date();
  const from = new Date();

  if (period === "weekly") from.setDate(now.getDate() - 7);
  else if (period === "yearly") from.setFullYear(now.getFullYear() - 1);
  else from.setMonth(now.getMonth() - 1); // monthly default

  return prisma.payment.findMany({
    where: { clinicId, status: "SUCCESS", createdAt: { gte: from } },
    select: { amount: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
};

export const getTodaySchedule = async (clinicId: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  return prisma.appointment.findMany({
    where: { clinicId, date: { gte: today, lt: tomorrow } },
    include: {
      doctor: { select: { name: true } },
      treatment: { select: { name: true } },
    },
    orderBy: { time: "asc" },
  });
};
