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
  app.get("/api/stats/weekly", async (req, res, next) => {
    try { res.json({ summary: await service.weeklySummary(req.query.end || undefined) }); }
    catch (err) { next(err); }
  });
  app.get("/api/export", async (req, res, next) => {
    try {
      const format = String(req.query.format || "json").toLowerCase();
      const data = await service.exportData(format);
      const stamp = new Date().toISOString().slice(0, 10);
      res.setHeader("Content-Disposition", `attachment; filename="fitflow-export-${stamp}.${format}"`);
      if (format === "csv") res.type("text/csv; charset=utf-8").send(data);
      else res.type("application/json; charset=utf-8").send(JSON.stringify(data, null, 2));
    } catch (err) { next(err); }
  });

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
