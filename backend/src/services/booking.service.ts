import prisma from "../lib/prisma";

export const getTreatments = async () => {
  return prisma.treatment.findMany({
    where:   { isActive: true },
    select:  { id: true, name: true, duration: true, price: true, category: true },
    orderBy: { name: "asc" },
  });
};

export const getDoctors = async (treatmentId?: string) => {
  return prisma.doctor.findMany({
    where:   { isActive: true },
    select:  { id: true, name: true, specialization: true, experience: true, image: true },
    orderBy: { name: "asc" },
  });
};

export const getAvailableSlots = async (doctorId: string, date: string) => {
  // Use date string boundaries to avoid timezone-dependent Date parsing.
  // Prisma stores date as DateTime; we compare gte/lte using ISO strings
  // anchored to midnight local time so the query is TZ-safe.
  const dayStart = new Date(`${date}T00:00:00`);
  const dayEnd   = new Date(`${date}T23:59:59.999`);

  const booked = await prisma.appointment.findMany({
    where: {
      doctorId,
      date:   { gte: dayStart, lte: dayEnd },
      status: { notIn: ["CANCELLED"] },
    },
    select: { time: true },
  });

  // Slots are plain "HH:MM" strings — no timezone conversion needed
  const bookedTimes = new Set(booked.map((a) => a.time));
  const slots: string[] = [];

  // Generate 9:00 AM – 5:30 PM in 30-minute increments
  for (let hour = 9; hour < 18; hour++) {
    for (const min of ["00", "30"]) {
      // Skip 17:30 — last slot is 17:00
      if (hour === 17 && min === "30") continue;
      const slot = `${String(hour).padStart(2, "0")}:${min}`;
      if (!bookedTimes.has(slot)) slots.push(slot);
    }
  }

  return slots;
};

export const createAppointment = async (data: {
  treatmentId:   string;
  doctorId:      string;
  date:          string;
  time:          string;
  patientName:   string;
  patientEmail:  string;
  patientPhone:  string;
  paymentMethod: "ONLINE" | "AT_CLINIC";
}) => {
  // Resolve clinicId from the treatment record
  const treatment = await prisma.treatment.findUnique({
    where:  { id: data.treatmentId },
    select: { clinicId: true },
  });
  if (!treatment) throw new Error("Treatment not found");

  const { clinicId } = treatment;

  // Upsert patient by phone within this clinic
  let patient = await prisma.patient.findFirst({
    where: { clinicId, phone: data.patientPhone },
  });

  if (!patient) {
    patient = await prisma.patient.create({
      data: {
        clinicId,
        name:  data.patientName,
        email: data.patientEmail,
        phone: data.patientPhone,
      },
    });
  }

  const appointment = await prisma.appointment.create({
    data: {
      clinicId,
      treatmentId:   data.treatmentId,
      doctorId:      data.doctorId,
      patientId:     patient.id,
      patientName:   data.patientName,
      patientEmail:  data.patientEmail,
      patientPhone:  data.patientPhone,
      date:          new Date(data.date + 'T00:00:00'),  // force local midnight, avoid UTC offset
      time:          data.time,
      paymentMethod: data.paymentMethod,
      status:        "PENDING",
    },
    select: { id: true, status: true },
  });

  return appointment;
};

export const getBookingSummary = async (id: string) => {
  return prisma.appointment.findUnique({
    where: { id },
    select: {
      id:            true,
      date:          true,
      time:          true,
      status:        true,
      paymentMethod: true,
      patientName:   true,
      treatment:     { select: { name: true, price: true } },
      doctor:        { select: { name: true } },
    },
  });
};
