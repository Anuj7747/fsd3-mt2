const path = require("path");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const itemRoutes = require("./routes/item.routes");
const dashboardRoutes = require("./routes/dashboard.routes");

const app = express();
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("This origin is not allowed by the API."));
    },
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "unavailable",
    database: connected ? "connected" : "disconnected",
  });
});
app.use("/api/items", itemRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api", (req, res) => {
  res.status(404).json({ message: "API endpoint not found." });
});

const frontendDirectory = path.resolve(__dirname, "..", "frontend", "dist");
const frontendIndex = path.join(frontendDirectory, "index.html");
app.use(express.static(frontendDirectory));
app.get("*", (req, res, next) => {
  res.sendFile(frontendIndex, (error) => {
    if (error) next();
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  const statusCode =
    error.statusCode ||
    error.status ||
    (error.name === "ValidationError" || error.name === "CastError" ? 400 : 500);
  const message =
    statusCode >= 500 ? "Internal server error." : error.message;

  if (statusCode >= 500) {
    console.error(error);
  }
  return res.status(statusCode).json({ message });
});

module.exports = app;
