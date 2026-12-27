import { Router } from "express";
import { createTermController } from "../controllers/termController.js";

/**
 * Express router for term listing (`/api/terms`), term details (`/api/terms/:id`),
 * and categories (`/api/categories`).
 */
export function createTermRoutes(dbOrProvider) {
  const router = Router();
  const controller = createTermController(dbOrProvider);

  router.get("/terms", controller.listTerms);
  router.get("/terms/:id", controller.getTerm);
  router.get("/categories", controller.listCategories);
  router.get("/documents", controller.listDocuments);

  return router;
}

export default createTermRoutes;
