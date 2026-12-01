const mongoose = require("mongoose");

const CACHE_KEY = "__chefStationMongoose";

function getDbCache() {
  if (!global[CACHE_KEY]) {
    global[CACHE_KEY] = {
      conn: null,
      promise: null,
      listenersAttached: false,
    };
  }
  return global[CACHE_KEY];
}

function sanitizeErrorMessage(message) {
  return String(message || "Unknown error").replace(
    /mongodb(\+srv)?:\/\/[^\s]+/gi,
    "mongodb$1://[redacted]"
  );
}

function attachConnectionListeners(cache) {
  if (cache.listenersAttached) return;
  cache.listenersAttached = true;

  mongoose.connection.on("disconnected", () => {
    cache.conn = null;
    console.warn("[mongodb] Connection disconnected.");
  });

  mongoose.connection.on("error", (err) => {
    cache.conn = null;
    console.error(
      `[mongodb] Connection error (${err?.name || "Error"}): ${sanitizeErrorMessage(
        err?.message
      )}`
    );
  });
}

async function connectDatabase() {
  const cache = getDbCache();

  if (mongoose.connection.readyState === 1) {
    cache.conn = mongoose.connection;
    return mongoose.connection;
  }

  if (cache.promise) {
    return cache.promise;
  }

  const rawUri = process.env.MONGODB_URI;
  const uri = typeof rawUri === "string" ? rawUri.trim() : "";

  if (!uri) {
    const err = new Error(
      "MONGODB_URI environment variable is not defined. Configure server/.env or Vercel environment variables."
    );
    err.category = "missing_env";
    err.code = "ENV_MONGODB_URI_MISSING";
    console.error(`[env] ${err.message}`);
    throw err;
  }

  if (!/^mongodb(\+srv)?:\/\//i.test(uri)) {
    const err = new Error(
      "MONGODB_URI environment variable must start with mongodb:// or mongodb+srv://."
    );
    err.category = "missing_env";
    err.code = "ENV_MONGODB_URI_INVALID";
    console.error(`[env] ${err.message}`);
    throw err;
  }

  mongoose.set("strictQuery", true);
  attachConnectionListeners(cache);

  cache.promise = mongoose
    .connect(uri, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
      maxPoolSize: 5,
    })
    .then(() => {
      cache.conn = mongoose.connection;
      console.log("[mongodb] Connected to database:", mongoose.connection.name);
      return mongoose.connection;
    })
    .catch((err) => {
      cache.conn = null;
      err.category = err.category || "mongodb_connection";
      console.error(
        `[mongodb] Failed to connect (${err.name || "Error"}, code=${
          err.code || "none"
        }): ${sanitizeErrorMessage(err.message)}`
      );
      throw err;
    })
    .finally(() => {
      cache.promise = null;
    });

  return cache.promise;
}

module.exports = { connectDatabase, sanitizeErrorMessage };