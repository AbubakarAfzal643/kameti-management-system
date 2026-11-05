import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDb } from "./config/db.js";
import kametiRoutes from "./routes/kameti.js";
import memberRoutes from "./routes/members.js";
import contributionRoutes from "./routes/contributions.js";
import payoutRoutes from "./routes/payouts.js";
import historyRoutes from "./routes/history.js";
import dashboardRoutes from "./routes/dashboard.js";
import authRoutes from "./routes/auth.js";
import publicRoutes from "./routes/public.js";
import collectionRoutes from "./routes/collection.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const app = express();
const port = Number(process.env.PORT) || 5000;
const frontendUrls = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim().replace(/\/$/, ""));

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/$/, "");
      if (
        frontendUrls.includes("*") ||
        frontendUrls.includes(cleanOrigin) ||
        cleanOrigin.endsWith(".vercel.app") ||
        cleanOrigin.includes("localhost")
      ) {
        return callback(null, true);
      }
      return callback(null, true); // Fallback: allow request so deployment is never blocked by CORS
    },
    credentials: true,
  })
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "kameti-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/collection", collectionRoutes);
app.use("/api/kameti", kametiRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/contributions", contributionRoutes);
app.use("/api/payouts", payoutRoutes);
app.use("/api/history", historyRoutes);

app.use(notFound);
app.use(errorHandler);

try {
  await connectDb(process.env.MONGODB_URI);
  app.listen(port, () => {
    console.log(`Kameti API listening on http://localhost:${port}`);
  });
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
