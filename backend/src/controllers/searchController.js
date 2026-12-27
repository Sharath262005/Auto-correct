import { z } from "zod";
import {
  getDatabase,
  getAllTerms,
  getAllAliases,
  getTermById,
  saveSearchHistory,
  getSearchHistory,
  clearSearchHistory,
  saveBenchmarkResult,
  getLatestBenchmarkResult
} from "../database/connection.js";
import {
  normalizeQuery,
  resolveAlias,
  searchMedicalTerms,
  findPrefixMatches,
  findAliasSuggestions,
  lookupMedicalTerm
} from "../services/searchService.js";
import { runBenchmark } from "../../benchmark/runBenchmark.js";

const searchQuerySchema = z.object({
  q: z
    .string("Query parameter 'q' is required.")
    .trim()
    .min(1, "Query parameter 'q' cannot be empty.")
    .max(120, "Query parameter 'q' must be 120 characters or fewer."),
  limit: z.coerce.number().int().min(1).max(20).optional(),
  maxDistance: z.coerce.number().int().min(0).max(10).optional()
});

const benchmarkBodySchema = z.object({
  sizes: z
    .array(z.coerce.number().int().min(10).max(100000))
    .min(1)
    .max(6)
    .optional(),
  maxDistance: z.coerce.number().int().min(0).max(5).optional(),
  queries: z.array(z.string().trim().min(1).max(80)).min(1).max(10).optional()
});

const historyBodySchema = z.object({
  query: z
    .string("Field 'query' is required.")
    .trim()
    .min(1, "Field 'query' cannot be empty.")
    .max(120, "Field 'query' must be 120 characters or fewer."),
  selectedTerm: z.string().trim().min(1).max(120).nullable().optional(),
  selectedTermId: z.coerce.number().int().positive().nullable().optional(),
  matchType: z.string().trim().min(1).max(40).nullable().optional()
});

const historyQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional()
});

/**
 * Creates controller handlers for spelling suggestions, medical lookups,
 * and benchmark execution.
 *
 * @param {import("better-sqlite3").Database|(() => import("better-sqlite3").Database)} [dbOrProvider]
 */
export function createSearchController(dbOrProvider) {
  const resolveDb = () =>
    typeof dbOrProvider === "function" ? dbOrProvider() : (dbOrProvider ?? getDatabase());

  return {
    /**
     * GET /api/search/suggest?q=diabetis
     */
    suggest(req, res, next) {
      try {
        const parsed = searchQuerySchema.parse(req.query);
        const db = resolveDb();
        const terms = getAllTerms(db);
        const aliases = getAllAliases(db);
        const normalizedQuery = normalizeQuery(parsed.q);

        const aliasMatch = resolveAlias(normalizedQuery, aliases, terms);
        if (aliasMatch) {
          return res.status(200).json({
            query: normalizedQuery,
            aliasMatch,
            suggestions: [],
            prefixMatches: [],
            aliasSuggestions: []
          });
        }

        const limit = parsed.limit ?? 5;
        const suggestions = searchMedicalTerms(normalizedQuery, terms, {
          limit,
          ...(parsed.maxDistance !== undefined ? { maxDistance: parsed.maxDistance } : {})
        });

        const suggestionTerms = suggestions.map((item) => item.term);
        const prefixMatches = findPrefixMatches(normalizedQuery, terms, {
          limit,
          minLength: 2,
          excludeTerms: suggestionTerms
        });

        const aliasSuggestions = findAliasSuggestions(normalizedQuery, aliases, {
          limit,
          minLength: 2,
          excludeTerms: suggestionTerms
        });

        return res.status(200).json({
          query: normalizedQuery,
          aliasMatch: null,
          suggestions,
          prefixMatches,
          aliasSuggestions
        });
      } catch (error) {
        return next(error);
      }
    },

    /**
     * GET /api/search?q=diabetes
     */
    search(req, res, next) {
      try {
        const parsed = searchQuerySchema.parse(req.query);
        const db = resolveDb();
        const terms = getAllTerms(db);
        const aliases = getAllAliases(db);

        const limit = parsed.limit ?? 5;
        const lookup = lookupMedicalTerm(parsed.q, terms, {
          aliases,
          limit,
          ...(parsed.maxDistance !== undefined ? { maxDistance: parsed.maxDistance } : {})
        });

        let matchType = "none";
        let result = null;
        let aliasMatched = null;
        let prefixMatches = [];
        let aliasSuggestions = [];

        if (lookup.exactMatch) {
          matchType = "exact";
          result = getTermById(lookup.exactMatch.id, db) ?? lookup.exactMatch;
        } else if (lookup.aliasMatch) {
          matchType = "alias";
          aliasMatched = lookup.aliasMatch.alias;
          result = lookup.aliasMatch.term_id
            ? (getTermById(lookup.aliasMatch.term_id, db) ?? lookup.aliasMatch)
            : lookup.aliasMatch;
        } else {
          const suggestionTerms = lookup.suggestions.map((item) => item.term);
          prefixMatches = findPrefixMatches(lookup.query, terms, {
            limit,
            minLength: 2,
            excludeTerms: suggestionTerms
          });

          aliasSuggestions = findAliasSuggestions(lookup.query, aliases, {
            limit,
            minLength: 2,
            excludeTerms: suggestionTerms
          });

          if (lookup.suggestions.length > 0) {
            matchType = "fuzzy";
          } else if (prefixMatches.length > 0) {
            matchType = "prefix";
          } else if (aliasSuggestions.length > 0) {
            matchType = "alias_suggestion";
          }
        }

        return res.status(200).json({
          query: lookup.query,
          matchType,
          result,
          aliasMatched,
          suggestions: lookup.suggestions,
          prefixMatches,
          aliasSuggestions
        });
      } catch (error) {
        return next(error);
      }
    },

    /**
     * POST /api/benchmark/run
     */
    runBenchmarkEndpoint(req, res, next) {
      try {
        const parsed = benchmarkBodySchema.parse(req.body ?? {});
        const db = resolveDb();
        const report = runBenchmark({
          sizes: parsed.sizes,
          maxDistance: parsed.maxDistance,
          queries: parsed.queries
        });

        const saved = saveBenchmarkResult(report, db);
        return res.status(200).json({
          id: saved.id,
          createdAt: saved.createdAt,
          hasResults: true,
          ...report
        });
      } catch (error) {
        return next(error);
      }
    },

    /**
     * GET /api/benchmark/results
     */
    getBenchmarkResults(_req, res, next) {
      try {
        const db = resolveDb();
        const latest = getLatestBenchmarkResult(db);

        if (!latest) {
          return res.status(200).json({
            hasResults: false,
            results: [],
            queries: [],
            maxDistance: 2,
            complexityNote: ""
          });
        }

        return res.status(200).json({
          hasResults: true,
          ...latest
        });
      } catch (error) {
        return next(error);
      }
    },

    /**
     * POST /api/history
     */
    recordHistory(req, res, next) {
      try {
        const parsed = historyBodySchema.parse(req.body ?? {});
        const db = resolveDb();

        // Guard foreign key cleanly if selectedTermId does not exist.
        const validTermId =
          parsed.selectedTermId && getTermById(parsed.selectedTermId, db)
            ? parsed.selectedTermId
            : null;

        const item = saveSearchHistory(
          {
            query: parsed.query,
            selectedTerm: parsed.selectedTerm ?? null,
            selectedTermId: validTermId,
            matchType: parsed.matchType ?? null
          },
          db
        );

        return res.status(201).json({ item });
      } catch (error) {
        return next(error);
      }
    },

    /**
     * GET /api/history
     */
    listHistory(req, res, next) {
      try {
        const parsed = historyQuerySchema.parse(req.query);
        const db = resolveDb();
        const history = getSearchHistory(parsed.limit ?? 50, db);

        return res.status(200).json({
          count: history.length,
          history
        });
      } catch (error) {
        return next(error);
      }
    },

    /**
     * DELETE /api/history
     */
    removeHistory(_req, res, next) {
      try {
        const db = resolveDb();
        const summary = clearSearchHistory(db);
        return res.status(200).json({
          cleared: true,
          deletedCount: summary.deletedCount
        });
      } catch (error) {
        return next(error);
      }
    }
  };
}
