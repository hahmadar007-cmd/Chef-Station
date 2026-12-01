const mongoose = require("mongoose");

let isConnected = false;
let connectionPromise = null;

async function connectDatabase() {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI environment variable is not defined. Configure server/.env before starting."
    );
  }

  mongoose.set("strictQuery", true);

  connectionPromise = mongoose
    .connect(uri, { serverSelectionTimeoutMS: 5000 })
    .then(() => {
      isConnected = true;
      console.log("Connected to MongoDB:", mongoose.connection.name);
      return mongoose.connection;
    })
    .finally(() => {
      connectionPromise = null;
    });

  return connectionPromise;
}

module.exports = { connectDatabase };