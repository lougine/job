import mongoose from "mongoose";
import app, { connectDatabase } from "./app.js";

const port = Number(process.env.PORT || 4000);
app.listen(port, () =>
  console.log(`Opportune API listening on http://localhost:${port}`),
);
connectDatabase().catch((error) =>
  console.error("MongoDB connection failed:", error.message),
);
