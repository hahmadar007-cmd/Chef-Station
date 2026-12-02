require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const mongoose = require("mongoose");

const { sanitizeErrorMessage } = require("./config/db");
const { initializeDatabase } = require("./middleware/database");
const menuRoutes = require("./routes/menuRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const adminReviewRoutes = require("./routes/adminReviewRoutes");

const app = express();
const PORT = Number(process.env.PORT || 5000);

// Trust Vercel / reverse-proxy headers so express-rate-limit reads client IP cleanly.
app.set("trust proxy", 1);

function normalizeOrigin(origin) {
  return String(origin || "").trim().replace(/\/+$/, "");
}

function buildAllowedOrigins() {
  const configured = (
    process.env.CLIENT_ORIGIN || "http://localhost:3000,http://localhost:3005"
  )
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

  const vercelHosts = [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]
    .map((host) =>
      String(host || "")
        .trim()
        .replace(/^https?:\/\//i, "")
        .replace(/\/+$/, "")
    )
    .filter(Boolean)
    .map((host) => `https://${host}`);

  return new Set([...configured, ...vercelHosts]);
}

const allowedOrigins = buildAllowedOrigins();

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }
      const normalized = normalizeOrigin(origin);
      if (allowedOrigins.has(normalized)) {
        return callback(null, true);
      }
      const err = new Error("CORS origin not allowed");
      err.status = 403;
      err.category = "cors";
      console.warn(`[cors] Blocked request from origin=${normalized}`);
      return callback(err);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(
  "/api/",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
  })
);

function getEnvReadinessChecks() {
  return {
    mongodbUriConfigured: Boolean(
      process.env.MONGODB_URI && process.env.MONGODB_URI.trim()
    ),
    clientOriginConfigured: Boolean(
      process.env.CLIENT_ORIGIN && process.env.CLIENT_ORIGIN.trim()
    ),
    whatsappNumberConfigured: Boolean(
      process.env.WHATSAPP_BUSINESS_NUMBER &&
        process.env.WHATSAPP_BUSINESS_NUMBER.replace(/[^\d]/g, "")
    ),
    jwtSecretConfigured: Boolean(
      process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16
    ),
    adminConfigured: Boolean(
      process.env.ADMIN_USERNAME &&
        (process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD)
    ),
  };
}

function classifyError(err) {
  if (err?.category) return err.category;
  if (err?.status === 403) return "cors";
  if (
    err?.name === "MongooseServerSelectionError" ||
    String(err?.name || "").startsWith("Mongo")
  ) {
    return "mongodb_connection";
  }
  return "route_execution";
}

app.get("/api/health", async (_req, res) => {
  const checks = getEnvReadinessChecks();

  try {
    await initializeDatabase();
    return res.status(200).json({
      ok: true,
      status: "ok",
      service: "chef-station-api",
      database: {
        status: "connected",
        readyState: mongoose.connection.readyState,
      },
      checks,
    });
  } catch (err) {
    const category = classifyError(err);
    const safeMessage = sanitizeErrorMessage(err?.message);
    console.error(
      `[health] Degraded status category=${category} name=${
        err?.name || "Error"
      } code=${err?.code || "none"} message=${safeMessage}`
    );

    return res.status(503).json({
      ok: false,
      status: "degraded",
      service: "chef-station-api",
      database: {
        status: "error",
        readyState: mongoose.connection.readyState,
        category,
        errorName: err?.name || "Error",
        code: err?.code || null,
        message:
          process.env.NODE_ENV === "production"
            ? "Database connection unavailable"
            : safeMessage,
      },
      checks,
    });
  }
});

app.use("/api", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin/reviews", adminReviewRoutes);

app.use((err, req, res, _next) => {
  const status = err.status || 500;
  const category = classifyError(err);
  const safeMessage = sanitizeErrorMessage(err?.message);

  console.error(
    `[api-error] category=${category} method=${req.method} path=${
      req.originalUrl
    } status=${status} name=${err?.name || "Error"} code=${
      err?.code || "none"
    } message=${safeMessage}`
  );

  res.status(status).json({
    error:
      process.env.NODE_ENV === "production" && status >= 500
        ? "Internal server error"
        : safeMessage || "Internal server error",
  });
});

async function start() {
  try {
    await initializeDatabase();
  } catch (err) {
    console.warn(
      "[startup] MongoDB connection/seed warning (ensure MONGODB_URI is running):",
      sanitizeErrorMessage(err.message)
    );
  }

  app.listen(PORT, () => {
    console.log(`Chef's Station API listening on http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  start();
}

// Export the Express application for Vercel's serverless runtime.
module.exports = app;