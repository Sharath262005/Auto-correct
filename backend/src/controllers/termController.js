import { z } from "zod";
import {
  getDatabase,
  getTermsByCategory,
  getTermById,
  getCategories,
  getDocuments
} from "../database/connection.js";
import { HttpError } from "../middleware/errorHandler.js";

const termIdParamsSchema = z.object({
  id: z.coerce.number().int().positive("Term ID must be a positive integer.")
});

const termListQuerySchema = z.object({
  category: z.string().trim().max(60).optional()
});

const documentListQuerySchema = z.object({
  category: z.string().trim().max(60).optional(),
  termId: z.coerce.number().int().positive().optional()
});

/**
 * Creates controller handlers for term listing, term details, and categories.
 *
 * @param {import("better-sqlite3").Database|(() => import("better-sqlite3").Database)} [dbOrProvider]
 */
export function createTermController(dbOrProvider) {
  const resolveDb = () =>
    typeof dbOrProvider === "function" ? dbOrProvider() : (dbOrProvider ?? getDatabase());

  return {
    /**
     * GET /api/terms?category=Endocrinology
     */
    listTerms(req, res, next) {
      try {
        const { category } = termListQuerySchema.parse(req.query);
        const db = resolveDb();
        const terms = getTermsByCategory(category, db);
        return res.status(200).json({
          category: category || "All",
          count: terms.length,
          terms
        });
      } catch (error) {
        return next(error);
      }
    },

    /**
     * GET /api/terms/:id
     */
    getTerm(req, res, next) {
      try {
        const { id } = termIdParamsSchema.parse(req.params);
        const db = resolveDb();
        const term = getTermById(id, db);

        if (!term) {
          return next(new HttpError(404, `Medical term with id ${id} was not found.`, "NotFoundError"));
        }

        return res.status(200).json(term);
      } catch (error) {
        return next(error);
      }
    },

    /**
     * GET /api/categories
     */
    listCategories(_req, res, next) {
      try {
        const db = resolveDb();
        const categories = getCategories(db);
        return res.status(200).json({ categories });
      } catch (error) {
        return next(error);
      }
    },

    /**
     * GET /api/documents?category=Cardiology&termId=2
     */
    listDocuments(req, res, next) {
      try {
        const { category, termId } = documentListQuerySchema.parse(req.query);
        const db = resolveDb();
        const documents = getDocuments({ category, termId }, db);
        return res.status(200).json({
          category: category || "All",
          count: documents.length,
          documents
        });
      } catch (error) {
        return next(error);
      }
    }
  };
}
