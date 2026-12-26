import { Router } from "express";
import { createSearchController } from "../controllers/searchController.js";

/**
 * Express router for `/api/search` endpoints.
 */
export function createSearchRoutes(dbOrProvider) {
  const router = Router();
  const controller = createSearchController(dbOrProvider);

  router.get("/suggest", controller.suggest);
  router.get("/", controller.search);

  return router;
}

export default createSearchRoutes;
