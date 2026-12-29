const mongoose = require("mongoose");

async function connectDatabase() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGODB_URI or MONGO_URI is required to start the API.");
  }

  await mongoose.connect(uri, {
    dbName: process.env.MONGODB_DB_NAME || "CampusLostFoundDB",
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected (${mongoose.connection.name}).`);
}

module.exports = connectDatabase;
