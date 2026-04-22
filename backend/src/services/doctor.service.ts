import prisma from "../lib/prisma";

export const getDoctors = async (clinicId: string) => {
  return prisma.doctor.findMany({
    where: { clinicId },
    orderBy: { name: "asc" },
  });
};

export const getDoctorById = async (id: string) => {
  return prisma.doctor.findUnique({ where: { id } });
};

export const createDoctor = async (data: any) => {
  return prisma.doctor.create({ data });
};

export const updateDoctor = async (id: string, data: any) => {
  return prisma.doctor.update({ where: { id }, data });
};

export const deleteDoctor = async (id: string) => {
  return prisma.doctor.delete({ where: { id } });
};
