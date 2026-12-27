import express from "express";
import cors from "cors";
import { getDatabase, getAllTerms } from "./database/connection.js";
import { createSearchRoutes } from "./routes/searchRoutes.js";
import { createTermRoutes } from "./routes/termRoutes.js";
import { createSearchController } from "./controllers/searchController.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

/**
 * Builds and configures the Express application. Accepts an optional SQLite
 * database instance (or provider) for isolated testing.
 *
 * @param {object} [options={}]
 * @param {import("better-sqlite3").Database|(() => import("better-sqlite3").Database)} [options.db]
 * @returns {import("express").Express}
 */
export function createApp({ db } = {}) {
  const app = express();
  const resolveDb = typeof db === "function" ? db : () => db ?? getDatabase();
  const benchmarkController = createSearchController(resolveDb);

  app.use(cors());
  app.use(express.json());

  app.get("/", (_req, res) => {
    res.status(200).json({
      service: "MedSearch Backend API",
      status: "running",
      endpoints: [
        "GET /api/health",
        "GET /api/search/suggest?q=diabetis",
        "GET /api/search?q=diabetes",
        "GET /api/terms",
        "GET /api/terms/:id",
        "GET /api/categories",
        "GET /api/documents",
        "GET /api/history",
        "POST /api/history",
        "DELETE /api/history",
        "POST /api/benchmark/run",
        "GET /api/benchmark/results"
      ]
    });
  });

  app.get("/api/health", (_req, res, next) => {
    try {
      const activeDb = resolveDb();
      const termsCount = getAllTerms(activeDb).length;
      return res.status(200).json({
        status: "ok",
        timestamp: new Date().toISOString(),
        database: {
          connected: Boolean(activeDb?.open),
          termsCount
        }
      });
    } catch (error) {
      return next(error);
    }
  });

  app.use("/api/search", createSearchRoutes(resolveDb));
  app.use("/api", createTermRoutes(resolveDb));
  app.get("/api/history", benchmarkController.listHistory);
  app.post("/api/history", benchmarkController.recordHistory);
  app.delete("/api/history", benchmarkController.removeHistory);
  app.post("/api/benchmark/run", benchmarkController.runBenchmarkEndpoint);
  app.get("/api/benchmark/results", benchmarkController.getBenchmarkResults);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
