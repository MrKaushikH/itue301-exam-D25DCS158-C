require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const requestLogger = require("./middleware/requestLogger");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");
const registerNotificationListener = require("./listeners/notificationListener");

const authRoutes = require("./routes/authRoutes");
const hubRoutes = require("./routes/hubRoutes");
const parcelRoutes = require("./routes/parcelRoutes");

function validateEnv() {
  const required = ["MONGO_URI", "JWT_SECRET"];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }
}

const app = express();

// 1. Global request logger
app.use(requestLogger);

// 2. CORS for Vite development and preview servers
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "http://localhost:5174",
      "http://127.0.0.1:5174",
      "http://localhost:4173",
      "http://127.0.0.1:4173",
    ],
    exposedHeaders: ["X-Cache"],
  })
);

// 3. Body parser
app.use(express.json());

// 4. API v1 routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/hubs", hubRoutes);
app.use("/api/v1/parcels", parcelRoutes);

// 5. 404 & Error handling middleware
app.use(notFound);
app.use(errorHandler);

async function startServer() {
  try {
    validateEnv();
    await connectDB();
    registerNotificationListener();

    const port = Number(process.env.PORT) || 5000;
    app.listen(port, () => {
      console.log(`[SERVER] SwiftParcel API listening on http://localhost:${port}/api/v1`);
    });
  } catch (err) {
    console.error("[STARTUP ERROR]", err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
