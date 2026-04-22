# DentalHub

A full-stack dental clinic management system with a public booking website, clinic admin panel, and super-admin dashboard.

---

## Project Structure

```
DentalHub/
├── backend/          ← Express + Prisma API (port 4000)
└── frontend/
    ├── web/          ← Public website + booking (port 3000)
    ├── admin/        ← Clinic admin dashboard (port 3001)
    └── super-admin/  ← Platform super-admin (port 3002)
```

---

## Prerequisites

- **Node.js** v18 or higher
- **PostgreSQL** running locally (or a hosted DB like Supabase / Railway)
- **npm** v9+

---

## 1. Backend Setup

```bash
cd backend
npm install
```

### Configure environment

Edit `backend/.env` (already created with defaults):

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/dentalhub"
JWT_SECRET="dentalhub_jwt_secret_change_this_in_production_32chars"
JWT_REFRESH_SECRET="dentalhub_refresh_secret_change_this_in_production"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
PORT=4000
NODE_ENV=development
SUPER_ADMIN_EMAIL="super@dentalhub.com"

# Razorpay (optional — only needed for online payments)
RAZORPAY_KEY_ID="rzp_test_xxxxxxxxxxxx"
RAZORPAY_KEY_SECRET="xxxxxxxxxxxxxxxxxxxx"
```

> ⚠️ Change `JWT_SECRET` and `JWT_REFRESH_SECRET` to long random strings before deploying.

### Set up the database

```bash
# Create the database schema
npm run db:push

# Seed with sample clinic, doctors, treatments
npm run seed
```

The seed output will print a **Clinic ID** — copy it, you'll need it for the web frontend.

### Start the backend

```bash
npm run dev
```

API is now running at **http://localhost:4000**  
Health check: **http://localhost:4000/health**

---

## 2. Frontend Setup

Each frontend is independent. Open a new terminal for each.

### Web (Public Site + Booking)

```bash
cd frontend/web
npm install
```

Edit `frontend/web/.env.local` and paste the Clinic ID from the seed step:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_CLINIC_ID=<paste_clinic_id_here>
```

```bash
npm run dev
```

Opens at **http://localhost:3000**

---

### Admin Dashboard (Clinic Admin)

```bash
cd frontend/admin
npm install
npm run dev
```

Opens at **http://localhost:3001**

**Login credentials** (from seed):
- Email: `admin@dentalhub.com`
- Password: `password123`

---

### Super-Admin Dashboard

```bash
cd frontend/super-admin
npm install
npm run dev
```

Opens at **http://localhost:3002**

**Login credentials** (from seed):
- Email: `super@dentalhub.com`
- Password: `superpassword123`

---

## API Overview

| Route group          | Base path         | Auth required        |
|----------------------|-------------------|----------------------|
| Authentication       | `/api/auth`       | No                   |
| Public (booking etc) | `/api/public`     | No                   |
| Clinic Admin         | `/api/admin`      | JWT (CLINIC_ADMIN)   |
| Super Admin          | `/api/super`      | JWT (SUPER_ADMIN)    |

### Key public endpoints

```
GET  /api/public/booking/treatments     — list active treatments
GET  /api/public/booking/doctors        — list active doctors
GET  /api/public/booking/slots?doctorId=&date=  — available time slots
POST /api/public/booking/appointments   — create appointment
GET  /api/public/booking/appointments/:id/confirm
POST /api/public/payment/order          — create Razorpay order
POST /api/public/payment/verify         — verify payment
POST /api/public/payment/at-clinic      — record pay-at-clinic
GET  /api/public/reviews?clinicId=      — approved reviews
POST /api/public/reviews?clinicId=      — submit review
GET  /api/public/clinic/:id/cms?page=   — CMS content
```

---

## Payments (Razorpay)

Online payments use [Razorpay](https://razorpay.com). To enable:

1. Create a free Razorpay account
2. Get test keys from **Dashboard → Settings → API Keys**
3. Add them to `backend/.env`

For local testing, use Razorpay's test card numbers.  
To skip payments entirely, choose **"Pay at Clinic"** during booking.

---

## Database Management

```bash
cd backend

npm run db:studio    # Open Prisma Studio (visual DB browser)
npm run db:migrate   # Run migrations (for schema changes)
npm run db:push      # Push schema without migration history (dev only)
npm run seed         # Re-seed sample data (⚠️ wipes existing data)
```

---

## Running Everything at Once (optional)

You can use [concurrently](https://npm.im/concurrently) from the `DentalHub` root:

```bash
npm install -g concurrently

concurrently \
  "cd backend && npm run dev" \
  "cd frontend/web && npm run dev" \
  "cd frontend/admin && npm run dev" \
  "cd frontend/super-admin && npm run dev"
```

---

## Common Issues

| Problem | Fix |
|---|---|
| `Missing required environment variables` | Copy `.env.example` to `.env` in `backend/` and fill in values |
| `Can't reach database` | Make sure PostgreSQL is running and `DATABASE_URL` is correct |
| `NEXT_PUBLIC_CLINIC_ID not set` | Run `npm run seed` in backend and paste the printed clinic ID into `frontend/web/.env.local` |
| Styles not loading | Make sure you ran `npm install` in the frontend folder — Tailwind is a dev dependency |
| `prisma generate` error | Run `npm install` first, then `npm run db:push` |
| CORS error from frontend | The API allows `localhost:3000–3002` by default. Check `ALLOWED_ORIGINS` in `backend/.env` if using different ports |
