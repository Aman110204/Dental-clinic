import prisma from "../lib/prisma";

export const getPatients = async (clinicId: string, search?: string) => {
  return prisma.patient.findMany({
    where: {
      clinicId,
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { phone: { contains: search } },
          { email: { contains: search, mode: "insensitive" } },
        ],
      }),
    },
    orderBy: { name: "asc" },
  });
};

export const getPatientById = async (id: string) => {
  return prisma.patient.findUnique({ where: { id } });
};

export const getPatientHistory = async (id: string) => {
  return prisma.appointment.findMany({
    where: { patientId: id },
    include: {
      treatment: { select: { name: true, price: true } },
      doctor: { select: { name: true } },
    },
    orderBy: { date: "desc" },
  });
};

export const updatePatient = async (id: string, data: any) => {
  return prisma.patient.update({ where: { id }, data });
};

export const deletePatient = async (id: string) => {
  return prisma.patient.delete({ where: { id } });
};
