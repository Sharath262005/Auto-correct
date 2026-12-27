import optimizedLevenshtein from "../algorithms/optimized.js";
import { rankCandidates } from "./rankingService.js";

/**
 * Normalizes a search query or dictionary term by trimming, lowercasing,
 * and collapsing consecutive whitespace.
 *
 * @param {string} value - Raw text input.
 * @returns {string} Normalized text.
 */
export function normalizeQuery(value) {
  if (typeof value !== "string") {
    throw new TypeError("Query must be a string.");
  }

  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Computes a length-aware default edit distance threshold when no explicit
 * `maxDistance` is supplied.
 *
 * @param {number} queryLength - Length of the normalized query.
 * @returns {number} Maximum permitted edit distance.
 */
export function getDefaultMaxDistance(queryLength) {
  if (queryLength <= 0) {
    return 0;
  }
  if (queryLength <= 4) {
    return 1;
  }
  if (queryLength <= 8) {
    return 2;
  }
  return 3;
}

/**
 * Looks up an exact normalized alias without mixing aliases into fuzzy
 * edit-distance spelling candidates.
 *
 * Supports either an array of `{ alias, term, ... }` objects, a plain
 * `{ [alias]: term }` lookup object, or a `Map`.
 *
 * @param {string} query - User search query.
 * @param {Array<object>|Object|Map} aliases - Alias collection.
 * @param {Array<object>} [dictionary=[]] - Optional dictionary to enrich canonical term data.
 * @returns {object|null} Resolved alias record or `null` when unmatched.
 */
export function resolveAlias(query, aliases, dictionary = []) {
  const normalizedQuery = normalizeQuery(query);
  if (!normalizedQuery || !aliases) {
    return null;
  }

  let matchedRecord = null;

  if (Array.isArray(aliases)) {
    for (const entry of aliases) {
      if (!entry || typeof entry.alias !== "string" || typeof entry.term !== "string") {
        continue;
      }
      if (normalizeQuery(entry.alias) === normalizedQuery) {
        matchedRecord = { ...entry, alias: entry.alias, term: entry.term };
        break;
      }
    }
  } else if (aliases instanceof Map) {
    for (const [aliasKey, targetTerm] of aliases.entries()) {
      if (typeof aliasKey === "string" && typeof targetTerm === "string" && normalizeQuery(aliasKey) === normalizedQuery) {
        matchedRecord = { alias: aliasKey, term: targetTerm };
        break;
      }
    }
  } else if (typeof aliases === "object") {
    for (const [aliasKey, targetTerm] of Object.entries(aliases)) {
      if (typeof targetTerm === "string" && normalizeQuery(aliasKey) === normalizedQuery) {
        matchedRecord = { alias: aliasKey, term: targetTerm };
        break;
      }
    }
  }

  if (!matchedRecord) {
    return null;
  }

  if (Array.isArray(dictionary) && dictionary.length > 0) {
    const normalizedTarget = normalizeQuery(matchedRecord.term);
    const canonicalEntry = dictionary.find(
      (item) => item && typeof item.term === "string" && normalizeQuery(item.term) === normalizedTarget
    );
    if (canonicalEntry) {
      return {
        ...canonicalEntry,
        ...matchedRecord,
        term: canonicalEntry.term
      };
    }
  }

  return matchedRecord;
}

/**
 * Core search pipeline shared by regular suggestions and benchmark diagnostics.
 * Applies length-difference pruning (`|m - n| > maxDistance`) before running DP.
 */
function runCandidateSearch(query, dictionary, options = {}) {
  const normalizedQuery = normalizeQuery(query);

  if (!Array.isArray(dictionary)) {
    throw new TypeError("Dictionary must be an array.");
  }

  const limit = options.limit ?? 5;
  if (!Number.isInteger(limit) || limit < 0) {
    throw new RangeError("Limit must be a non-negative integer.");
  }

  const maxDistance = options.maxDistance !== undefined
    ? options.maxDistance
    : getDefaultMaxDistance(normalizedQuery.length);

  if (typeof maxDistance !== "number" || !Number.isFinite(maxDistance) || maxDistance < 0) {
    throw new RangeError("maxDistance must be a non-negative number.");
  }

  const distanceFn = options.distanceFn ?? optimizedLevenshtein;
  if (typeof distanceFn !== "function") {
    throw new TypeError("distanceFn must be a function.");
  }

  if (!normalizedQuery || dictionary.length === 0 || limit === 0) {
    return {
      query: normalizedQuery,
      maxDistance,
      dpComputations: 0,
      candidatesFiltered: 0,
      results: []
    };
  }

  const candidates = [];
  let dpComputations = 0;
  let candidatesFiltered = 0;

  for (const entry of dictionary) {
    if (!entry || typeof entry.term !== "string") {
      continue;
    }

    const normalizedTerm = normalizeQuery(entry.term);
    if (!normalizedTerm) {
      continue;
    }

    // Safe pruning: minimum possible edit distance is |m - n|.
    if (Math.abs(normalizedQuery.length - normalizedTerm.length) > maxDistance) {
      candidatesFiltered += 1;
      continue;
    }

    dpComputations += 1;
    const distance = distanceFn(normalizedQuery, normalizedTerm);

    if (distance <= maxDistance) {
      candidates.push({
        ...entry,
        frequency: typeof entry.frequency === "number" && Number.isFinite(entry.frequency) ? entry.frequency : 0,
        distance
      });
    }
  }

  return {
    query: normalizedQuery,
    maxDistance,
    dpComputations,
    candidatesFiltered,
    results: rankCandidates(candidates, limit)
  };
}

/**
 * Searches a medical dictionary for spelling suggestions using optimized
 * Levenshtein edit distance, ranking by edit distance then term frequency,
 * and returns up to `limit` (default 5) top candidates.
 *
 * @param {string} query - Search query.
 * @param {Array<object>} dictionary - Array of `{ term, frequency?, ... }` objects.
 * @param {object} [options={}] - Optional `{ maxDistance, limit, distanceFn }`.
 * @returns {Array<object>} Ranked top spelling suggestions.
 */
export function searchMedicalTerms(query, dictionary, options = {}) {
  return runCandidateSearch(query, dictionary, options).results;
}

/**
 * Executes `searchMedicalTerms` while returning instrumentation counts for
 * benchmarking and diagnostics.
 *
 * @param {string} query - Search query.
 * @param {Array<object>} dictionary - Array of `{ term, frequency?, ... }` objects.
 * @param {object} [options={}] - Optional `{ maxDistance, limit, distanceFn }`.
 * @returns {{ query: string, maxDistance: number, dpComputations: number, candidatesFiltered: number, results: Array<object> }}
 */
export function searchWithMetrics(query, dictionary, options = {}) {
  return runCandidateSearch(query, dictionary, options);
}

/**
 * Finds dictionary terms starting with the normalized query prefix, ordered by
 * frequency descending then alphabetically. Kept separate from Levenshtein
 * whole-word spelling correction.
 *
 * @param {string} query - Search query.
 * @param {Array<object>} dictionary - Medical term entries.
 * @param {object} [options={}] - Optional `{ limit = 5, minLength = 2, excludeTerms = [] }`.
 * @returns {Array<object>} Prefix-matched entries.
 */
export function findPrefixMatches(query, dictionary, options = {}) {
  const normalizedQuery = normalizeQuery(query);
  if (!Array.isArray(dictionary)) {
    throw new TypeError("Dictionary must be an array.");
  }

  const limit = options.limit ?? 5;
  const minLength = options.minLength ?? 2;
  if (!Number.isInteger(limit) || limit < 0) {
    throw new RangeError("Limit must be a non-negative integer.");
  }

  if (normalizedQuery.length < minLength || limit === 0 || dictionary.length === 0) {
    return [];
  }

  const excluded = new Set(
    (options.excludeTerms ?? []).map((term) => normalizeQuery(String(term)))
  );

  const matches = [];
  for (const entry of dictionary) {
    if (!entry || typeof entry.term !== "string") {
      continue;
    }

    const normalizedTerm = normalizeQuery(entry.term);
    if (!normalizedTerm || excluded.has(normalizedTerm)) {
      continue;
    }

    if (normalizedTerm.startsWith(normalizedQuery)) {
      matches.push({
        ...entry,
        frequency:
          typeof entry.frequency === "number" && Number.isFinite(entry.frequency)
            ? entry.frequency
            : 0
      });
    }
  }

  matches.sort((a, b) => {
    if (b.frequency !== a.frequency) {
      return b.frequency - a.frequency;
    }
    return String(a.term).localeCompare(String(b.term));
  });

  return matches.slice(0, limit);
}

/**
 * Finds medical alias matches for partial phrases (e.g., "high" -> "high blood pressure" -> "hypertension")
 * and multi-word alias typos (e.g., "high blood presure" -> "high blood pressure"), keeping aliases
 * separate from canonical whole-word Levenshtein candidates.
 *
 * @param {string} query - Search query.
 * @param {Array<object>} aliases - Alias records containing `{ alias, term, ... }`.
 * @param {object} [options={}] - Optional `{ limit = 5, minLength = 2, excludeTerms = [] }`.
 * @returns {Array<object>} Ranked alias suggestions deduplicated by canonical term.
 */
export function findAliasSuggestions(query, aliases, options = {}) {
  const normalizedQuery = normalizeQuery(query);
  if (!Array.isArray(aliases) || aliases.length === 0) {
    return [];
  }

  const limit = options.limit ?? 5;
  const minLength = options.minLength ?? 2;
  if (!Number.isInteger(limit) || limit < 0) {
    throw new RangeError("Limit must be a non-negative integer.");
  }

  if (normalizedQuery.length < minLength || limit === 0) {
    return [];
  }

  const excluded = new Set(
    (options.excludeTerms ?? []).map((term) => normalizeQuery(String(term)))
  );

  const bestByTerm = new Map();

  for (const entry of aliases) {
    if (!entry || typeof entry.alias !== "string" || typeof entry.term !== "string") {
      continue;
    }

    const normalizedTerm = normalizeQuery(entry.term);
    if (!normalizedTerm || excluded.has(normalizedTerm)) {
      continue;
    }

    const normalizedAlias = normalizeQuery(entry.alias);
    if (!normalizedAlias || normalizedAlias === normalizedQuery) {
      continue;
    }

    let matchRank = null;
    let aliasDistance = null;

    if (normalizedAlias.startsWith(normalizedQuery)) {
      matchRank = 0;
    } else if (normalizedAlias.split(" ").some((token) => token.startsWith(normalizedQuery))) {
      matchRank = 1;
    } else if (
      normalizedQuery.length >= 4 &&
      (normalizedAlias.includes(" ") || normalizedQuery.includes(" "))
    ) {
      const maxAliasDistance = normalizedAlias.length >= 10 ? 2 : 1;
      if (Math.abs(normalizedQuery.length - normalizedAlias.length) <= maxAliasDistance) {
        const dist = optimizedLevenshtein(normalizedQuery, normalizedAlias);
        if (dist <= maxAliasDistance) {
          matchRank = 2;
          aliasDistance = dist;
        }
      }
    }

    if (matchRank === null) {
      continue;
    }

    const candidate = {
      ...entry,
      frequency:
        typeof entry.frequency === "number" && Number.isFinite(entry.frequency)
          ? entry.frequency
          : 0,
      matchRank,
      distance: aliasDistance
    };

    const existing = bestByTerm.get(normalizedTerm);
    if (
      !existing ||
      candidate.matchRank < existing.matchRank ||
      (candidate.matchRank === existing.matchRank &&
        (candidate.distance ?? 0) < (existing.distance ?? 0)) ||
      (candidate.matchRank === existing.matchRank &&
        (candidate.distance ?? 0) === (existing.distance ?? 0) &&
        candidate.frequency > existing.frequency)
    ) {
      bestByTerm.set(normalizedTerm, candidate);
    }
  }

  return Array.from(bestByTerm.values())
    .sort((a, b) => {
      if (a.matchRank !== b.matchRank) {
        return a.matchRank - b.matchRank;
      }
      if ((a.distance ?? 0) !== (b.distance ?? 0)) {
        return (a.distance ?? 0) - (b.distance ?? 0);
      }
      if (b.frequency !== a.frequency) {
        return b.frequency - a.frequency;
      }
      return String(a.alias).localeCompare(String(b.alias));
    })
    .slice(0, limit)
    .map(({ matchRank: _rank, ...rest }) => rest);
}

/**
 * Unified lookup separating exact term matches, exact alias resolution,
 * and character-level spelling suggestions.
 *
 * @param {string} query - Search query.
 * @param {Array<object>} dictionary - Medical term entries.
 * @param {object} [options={}] - Optional `{ aliases, maxDistance, limit, distanceFn }`.
 * @returns {{ query: string, exactMatch: object|null, aliasMatch: object|null, suggestions: Array<object> }}
 */
export function lookupMedicalTerm(query, dictionary, options = {}) {
  const normalizedQuery = normalizeQuery(query);
  if (!Array.isArray(dictionary)) {
    throw new TypeError("Dictionary must be an array.");
  }

  if (!normalizedQuery) {
    return {
      query: normalizedQuery,
      exactMatch: null,
      aliasMatch: null,
      suggestions: []
    };
  }

  const exactMatch = dictionary.find(
    (entry) => entry && typeof entry.term === "string" && normalizeQuery(entry.term) === normalizedQuery
  ) ?? null;

  const aliasMatch = exactMatch ? null : resolveAlias(normalizedQuery, options.aliases, dictionary);

  // Exact alias hits resolve directly rather than being treated as character typos.
  const suggestions = aliasMatch ? [] : searchMedicalTerms(normalizedQuery, dictionary, options);

  return {
    query: normalizedQuery,
    exactMatch,
    aliasMatch,
    suggestions
  };
}

export default searchMedicalTerms;
