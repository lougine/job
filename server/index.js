import "./config/loadEnv.js";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import jobsRouter from "./routes/jobs.js";
import usersRouter from "./routes/users.js";
import applicationsRouter from "./routes/applications.js";
import { getAllowedClientOrigins } from "./services/clientOrigins.js";

const app = express();
app.use(cors({ origin: [...getAllowedClientOrigins()] }));
app.use(express.json({ limit: "1mb" }));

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

const port = Number(process.env.PORT || 4000);
app.listen(port, () =>
  console.log(`Opportune API listening on http://localhost:${port}`),
);

if (process.env.MONGODB_URI) {
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => console.log("MongoDB connected"))
    .catch((error) =>
      console.error("MongoDB connection failed:", error.message),
    );
} else {
  console.log(
    "MONGODB_URI is not set; API starts without database persistence.",
  );
}
