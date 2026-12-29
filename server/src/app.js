import express from "express";
import cors from "cors";
import { config } from "./config/env.js";
import { habitsRouter } from "./routes/habits.js";
import { goalsRouter } from "./routes/goals.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import { securityHeaders, writeRateLimit } from "./middleware/security.js";

export function createApp(service) {
  const app = express();
  app.disable("x-powered-by");
  app.use(securityHeaders);
  app.use("/api", writeRateLimit());
  app.use(cors({ origin: config.clientOrigins }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "fitflow-api", time: new Date().toISOString() });
  });
  app.use("/api/habits", habitsRouter(service));
  app.use("/api/goals", goalsRouter(service));
  app.get("/api/stats", async (req, res, next) => {
    try { res.json({ stats: await service.stats() }); } catch (err) { next(err); }
  });

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
