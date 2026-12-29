require("dotenv").config();

const app = require("./app");
const connectDatabase = require("./config/db");
const mongoose = require("mongoose");

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  await connectDatabase();

  const server = app.listen(port, () => {
    console.log(`Campus Lost and Found API listening on port ${port}.`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received; closing the server.`);
    server.close(async (error) => {
      if (error) {
        console.error("Could not close the HTTP server cleanly.", error);
        process.exitCode = 1;
      }
      try {
        await mongoose.disconnect();
      } catch (disconnectError) {
        console.error("Could not close the MongoDB connection cleanly.", disconnectError);
        process.exitCode = 1;
      }
    });
  };

  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
}

startServer().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exitCode = 1;
});
