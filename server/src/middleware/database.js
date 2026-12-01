const mongoose = require("mongoose");
const { connectDatabase } = require("../config/db");
const { seedIfEmpty } = require("../seed");

let initializationPromise = null;
let seedVerified = false;

/**
 * Ensures MongoDB is connected and initial menu data exists.
 * Reconnects if the underlying Mongoose socket dropped in a warm serverless instance.
 */
async function initializeDatabase() {
  if (mongoose.connection.readyState === 1 && seedVerified) {
    return mongoose.connection;
  }

  if (!initializationPromise) {
    initializationPromise = (async () => {
      await connectDatabase();

      if (!seedVerified) {
        const seedResult = await seedIfEmpty();
        seedVerified = true;

        if (seedResult.seeded) {
          console.log(
            `[seed] Seeded ${seedResult.categories} categories and ${seedResult.items} menu items.`
          );
        }
      }

      return mongoose.connection;
    })();
  }

  try {
    return await initializationPromise;
  } catch (err) {
    throw err;
  } finally {
    initializationPromise = null;
  }
}

async function requireDatabase(_req, _res, next) {
  try {
    await initializeDatabase();
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  initializeDatabase,
  requireDatabase,
};
