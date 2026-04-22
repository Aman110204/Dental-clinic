import prisma from "../lib/prisma";

const upsert = (clinicId: string, page: string, data: any) =>
  prisma.cmsContent.upsert({
    where:  { clinicId_page: { clinicId, page: page as any } },
    update: { content: data },
    create: { clinicId, page: page as any, content: data },
  });

export const getCmsContent = async (clinicId: string, page?: string) =>
  prisma.cmsContent.findFirst({
    where: { clinicId, ...(page && { page: page as any }) },
  });

export const getAllCmsContent = async (clinicId: string) =>
  prisma.cmsContent.findMany({ where: { clinicId } });

export const updateHomePage      = (clinicId: string, data: any) => upsert(clinicId, "home",      data);
export const updateTreatmentPage = (clinicId: string, data: any) => upsert(clinicId, "treatment", data);
export const updateDoctorPage    = (clinicId: string, data: any) => upsert(clinicId, "doctor",    data);
export const updateAboutPage     = (clinicId: string, data: any) => upsert(clinicId, "about",     data);
export const updateContactPage   = (clinicId: string, data: any) => upsert(clinicId, "contact",   data);

// Reviews — admin only saves section heading, not the review list
export const updateReviewsMeta = async (clinicId: string, meta: { sectionTitle?: string; sectionSubtitle?: string }) => {
  const existing = await prisma.cmsContent.findFirst({
    where: { clinicId, page: "reviews" },
  });
  const current = (existing?.content as any) ?? {};
  return upsert(clinicId, "reviews", { ...current, ...meta });
};

// Approve a patient-submitted review
export const approveReview = async (clinicId: string, reviewId: string) => {
  const doc = await prisma.cmsContent.findFirst({ where: { clinicId, page: "reviews" } });
  if (!doc) throw new Error("Reviews not found");

  const content = doc.content as any;
  const reviews = (content.reviews ?? []).map((r: any) =>
    r.id === reviewId ? { ...r, approved: true } : r
  );
  return prisma.cmsContent.update({ where: { id: doc.id }, data: { content: { ...content, reviews } } });
};

// Delete a review (admin)
export const deleteReview = async (clinicId: string, reviewId: string) => {
  const doc = await prisma.cmsContent.findFirst({ where: { clinicId, page: "reviews" } });
  if (!doc) throw new Error("Reviews not found");

  const content = doc.content as any;
  const reviews = (content.reviews ?? []).filter((r: any) => r.id !== reviewId);
  return prisma.cmsContent.update({ where: { id: doc.id }, data: { content: { ...content, reviews } } });
};
