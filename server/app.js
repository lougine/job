import "./config/loadEnv.js";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import jobsRouter from "./routes/jobs.js";
import usersRouter from "./routes/users.js";
import applicationsRouter from "./routes/applications.js";
import { getAllowedClientOrigins } from "./services/clientOrigins.js";

const app = express();
let databaseConnection;

export function connectDatabase() {
  if (!process.env.MONGODB_URI || mongoose.connection.readyState === 1) {
    return Promise.resolve();
  }

  if (!databaseConnection) {
    databaseConnection = mongoose
      .connect(process.env.MONGODB_URI)
      .then(() => console.log("MongoDB connected"))
      .catch((error) => {
        databaseConnection = null;
        throw error;
      });
  }

  return databaseConnection;
}

app.use(cors({ origin: [...getAllowedClientOrigins()] }));
app.use(express.json({ limit: "1mb" }));
app.use(async (_req, _res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (error) {
    next(error);
  }
});

app.get("/api/health", (_req, res) =>
  res.json({
    ok: true,
    database: mongoose.connection.readyState === 1 ? "connected" : "offline",
  }),
);
app.use("/api/jobs", jobsRouter);
app.use("/api/users", usersRouter);
app.use("/api/applications", applicationsRouter);
app.use((error, _req, res, _next) => {
  const status = error.status || error.statusCode || 500;
  res.status(status).json({
    error:
      status === 413
        ? "CV files must be 5 MB or smaller."
        : error.message || "Server error",
  });
});

export default app;
