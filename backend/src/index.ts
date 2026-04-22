import "dotenv/config";
import express       from "express";

// ── Startup env validation ────────────────────────────────────
const REQUIRED_ENV = ["JWT_SECRET", "JWT_REFRESH_SECRET", "DATABASE_URL"];
const missing = REQUIRED_ENV.filter(k => !process.env[k]);
if (missing.length) {
  console.error("❌  Missing required environment variables:", missing.join(", "));
  console.error("   Copy packages/api/.env.example to .env and fill in the values.");
  process.exit(1);
}
import cors          from "cors";
import morgan        from "morgan";
import authRoutes    from "./routes/auth.routes";
import publicRoutes  from "./routes/public/index";
import adminRoutes   from "./routes/admin/index";
import superRoutes   from "./routes/super/index";
import { errorHandler } from "./middlewares/error";

const app  = express();
const PORT = process.env.PORT || 4000;

// ── Middleware ────────────────────────────────────────────────
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map(s => s.trim())
  : ["http://localhost:3000", "http://localhost:3001", "http://localhost:3002"];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. curl, mobile apps, same-origin SSR fetches)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS: origin '${origin}' not allowed`));
  },
  credentials: true,
}));
app.use(express.json());
app.use(morgan(process.env.NODE_ENV === "development" ? "dev" : "combined"));

// ── Health check ─────────────────────────────────────────────
app.get("/health", (_req, res) =>
  res.json({ status: "ok", ts: new Date().toISOString() })
);

// ── Routes ───────────────────────────────────────────────────
app.use("/api/auth",   authRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/admin",  adminRoutes);
app.use("/api/super",  superRoutes);

// ── 404 ──────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: "Route not found" }));

// ── Global error handler (must be last) ──────────────────────
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀  API running  → http://localhost:${PORT}`);
  console.log(`   Health check → http://localhost:${PORT}/health`);
});

export default app;
