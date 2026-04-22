import prisma from "../lib/prisma";

export const getAppointments = async (filters: {
  clinicId: string;
  status?: string;
  date?: string;
}) => {
  const { clinicId, status, date } = filters;
  return prisma.appointment.findMany({
    where: {
      clinicId,
      ...(status && { status }),
      ...(date && {
        date: {
          gte: new Date(`${date}T00:00:00`),
          lte: new Date(`${date}T23:59:59`),
        },
      }),
    },
    include: {
      doctor: { select: { name: true } },
      treatment: { select: { name: true } },
    },
    orderBy: { date: "desc" },
  });
};

export const getAppointmentById = async (id: string) => {
  return prisma.appointment.findUnique({
    where: { id },
    include: {
      doctor: { select: { name: true, specialization: true } },
      treatment: { select: { name: true, price: true } },
    },
  });
};

export const updateAppointmentStatus = async (id: string, status: string) => {
  return prisma.appointment.update({
    where: { id },
    data: { status },
  });
};

export const deleteAppointment = async (id: string) => {
  return prisma.appointment.delete({ where: { id } });
};
