require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");

const { connectDatabase } = require("./config/db");
const { seedIfEmpty } = require("./seed");
const menuRoutes = require("./routes/menuRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
const PORT = Number(process.env.PORT || 5000);

const allowedOrigins = (
  process.env.CLIENT_ORIGIN || "http://localhost:3000,http://localhost:3005"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("CORS origin not allowed"));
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

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "chef-station-api" });
});

let databaseInitialization;

async function initializeDatabase() {
  if (!databaseInitialization) {
    databaseInitialization = (async () => {
      await connectDatabase();
      const seedResult = await seedIfEmpty();

      if (seedResult.seeded) {
        console.log(
          `Seeded ${seedResult.categories} categories and ${seedResult.items} menu items.`
        );
      }
    })();
  }

  try {
    await databaseInitialization;
  } catch (err) {
    databaseInitialization = null;
    throw err;
  }
}

app.use("/api", async (_req, _res, next) => {
  try {
    await initializeDatabase();
    next();
  } catch (err) {
    next(err);
  }
});

app.use("/api", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);

app.use((err, _req, res, _next) => {
  console.error("API error:", err);
  const status = err.status || 500;

  res.status(status).json({
    error:
      process.env.NODE_ENV === "production" && status === 500
        ? "Internal server error"
        : err.message || "Internal server error",
  });
});

async function start() {
  try {
    await initializeDatabase();
  } catch (err) {
    console.warn(
      "MongoDB connection/seed warning (ensure MONGODB_URI is running):",
      err.message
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