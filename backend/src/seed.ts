import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱  Seeding database…\n");

  // ── Wipe in correct FK order ───────────────────────────────
  await prisma.payment.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.cmsContent.deleteMany();
  await prisma.treatment.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.clinic.deleteMany();
  console.log("🗑️   Cleared existing data");

  // ── Clinic (CLINIC_ADMIN) ──────────────────────────────────
  const passwordHash = await bcrypt.hash("password123", 12);

  const clinic = await prisma.clinic.create({
    data: {
      name:         "DentalHub Bangalore",
      email:        "admin@dentalhub.com",
      passwordHash,
      phone:        "9990001234",
      address:      "12, MG Road, Bangalore, Karnataka 560001",
      status:       "ACTIVE",
    },
  });
  console.log(`✅  Clinic     → ${clinic.name}`);
  console.log(`   Login      → admin@dentalhub.com  /  password123`);
  console.log(`   Clinic ID  → ${clinic.id}\n`);

  // ── Super Admin clinic (role assigned via JWT in auth controller) ──
  // For now, create a second clinic whose account we'll use as SUPER_ADMIN.
  // Feature 10 will introduce a dedicated SuperAdmin table.
  const superHash = await bcrypt.hash("superpassword123", 12);
  const superClinic = await prisma.clinic.create({
    data: {
      name:         "Platform Super Admin",
      email:        "super@dentalhub.com",
      passwordHash: superHash,
      phone:        "0000000000",
      status:       "ACTIVE",
    },
  });
  console.log(`✅  Super Admin → super@dentalhub.com  /  superpassword123`);
  console.log(`   (Role is set via JWT — update auth.controller to check this email)\n`);

  // ── Doctors ────────────────────────────────────────────────
  const doctorData = [
    { name: "Dr. Priya Sharma",  specialization: "General Dentistry",  experience: 12, bio: "Expert in preventive care and routine dental procedures with 12 years of experience." },
    { name: "Dr. Arjun Mehta",   specialization: "Orthodontics",       experience: 9,  bio: "Specialist in braces, Invisalign, and bite correction for all ages." },
    { name: "Dr. Sneha Kapoor",  specialization: "Cosmetic Dentistry", experience: 7,  bio: "Focused on smile makeovers, porcelain veneers, and teeth whitening." },
    { name: "Dr. Ravi Kumar",    specialization: "Oral Surgery",       experience: 15, bio: "Experienced oral surgeon for extractions, implants, and jaw procedures." },
  ];

  const doctors = await Promise.all(
    doctorData.map(d =>
      prisma.doctor.create({ data: { ...d, clinicId: clinic.id, isActive: true } })
    )
  );
  doctors.forEach(d =>
    console.log(`✅  Doctor     → ${d.name}  (${d.specialization})  id: ${d.id}`)
  );
  console.log();

  // ── Treatments ────────────────────────────────────────────
  const treatmentData = [
    { name: "Dental Check-up & Cleaning",  category: "Preventive",   duration: 45,  price: 1500,  description: "Comprehensive oral examination and professional cleaning for optimal dental health." },
    { name: "Teeth Whitening",              category: "Cosmetic",     duration: 60,  price: 2500,  description: "Brighten your smile with professional-grade whitening for lasting results." },
    { name: "Root Canal Treatment",         category: "Endodontics",  duration: 90,  price: 12000, description: "Pain-free root canal procedures using the latest technology and gentle techniques." },
    { name: "Braces (Orthodontics)",        category: "Orthodontics", duration: 60,  price: 45000, description: "Comprehensive orthodontic treatment to straighten teeth and correct bite issues." },
    { name: "Tooth Extraction",             category: "Oral Surgery", duration: 30,  price: 800,   description: "Safe and comfortable extractions performed by our experienced oral surgeons." },
  ];

  const treatments = await Promise.all(
    treatmentData.map(t =>
      prisma.treatment.create({ data: { ...t, clinicId: clinic.id, isActive: true } })
    )
  );
  treatments.forEach(t =>
    console.log(`✅  Treatment  → ${t.name}  (₹${t.price})  id: ${t.id}`)
  );
  console.log();

  // ── CMS defaults ──────────────────────────────────────────
  await prisma.cmsContent.create({
    data: {
      clinicId: clinic.id,
      page:     "home",
      content:  {
        heroTitle:    "Your Smile, Our Priority",
        heroSubtitle: "World-class dental care in the heart of Bangalore.",
        ctaText:      "Book Appointment",
      },
    },
  });

  await prisma.cmsContent.create({
    data: {
      clinicId: clinic.id,
      page:     "reviews",
      content:  {
  reviews: [
          { id: "seed_r1", name: "Akash Sharma",  text: "Best dental experience I've ever had — thorough, gentle, and professional.", rating: 5, approved: true, createdAt: new Date().toISOString() },
          { id: "seed_r2", name: "Priya Mehta",   text: "Dr. Sharma is exceptional. My root canal was completely painless.", rating: 5, approved: true, createdAt: new Date().toISOString() },
          { id: "seed_r3", name: "Rahul Verma",   text: "Spotless clinic, warm staff, and transparent pricing. Highly recommend!", rating: 5, approved: true, createdAt: new Date().toISOString() },
        ],
      },
    },
  });
  console.log(`✅  CMS        → home + reviews defaults created\n`);

  // ── Summary ───────────────────────────────────────────────
  console.log("─────────────────────────────────────────────────────");
  console.log("Seed complete. Quick-reference IDs:\n");
  console.log(`  CLINIC_ID     = ${clinic.id}`);
  console.log(`  DOCTOR IDs:`);
  doctors.forEach(d => console.log(`    ${d.name.padEnd(22)} = ${d.id}`));
  console.log(`  TREATMENT IDs:`);
  treatments.forEach(t => console.log(`    ${t.name.padEnd(30)} = ${t.id}`));
  console.log("─────────────────────────────────────────────────────\n");
}

main()
  .catch(err => { console.error("❌  Seed failed:", err); process.exit(1); })
  .finally(() => prisma.$disconnect());
