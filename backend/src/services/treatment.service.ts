import prisma from "../lib/prisma";

export const getTreatments = async (clinicId: string) => {
  return prisma.treatment.findMany({
    where: { clinicId },
    orderBy: { name: "asc" },
  });
};

export const getTreatmentById = async (id: string) => {
  return prisma.treatment.findUnique({ where: { id } });
};

export const createTreatment = async (data: any) => {
  return prisma.treatment.create({ data });
};

export const updateTreatment = async (id: string, data: any) => {
  return prisma.treatment.update({ where: { id }, data });
};

export const deleteTreatment = async (id: string) => {
  return prisma.treatment.delete({ where: { id } });
};
