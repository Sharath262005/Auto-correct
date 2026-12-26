/**
 * Compares two candidate objects for deterministic suggestion ordering:
 * 1. Smaller Levenshtein edit distance always ranks higher.
 * 2. Higher term frequency breaks ties within the same edit distance.
 * 3. Alphabetical order on `term` breaks any remaining ties.
 *
 * @param {object} a - First candidate `{ term, distance, frequency }`.
 * @param {object} b - Second candidate `{ term, distance, frequency }`.
 * @returns {number} Comparator result.
 */
export function compareCandidates(a, b) {
  if (a.distance !== b.distance) {
    return a.distance - b.distance;
  }

  const freqA = typeof a.frequency === "number" && Number.isFinite(a.frequency) ? a.frequency : 0;
  const freqB = typeof b.frequency === "number" && Number.isFinite(b.frequency) ? b.frequency : 0;
  if (freqA !== freqB) {
    return freqB - freqA;
  }

  return String(a.term).localeCompare(String(b.term));
}

/**
 * Ranks filtered spelling candidates and returns at most `limit` top entries.
 * Does not mutate the input array.
 *
 * @param {Array<object>} candidates - Candidates containing `term`, `distance`, and optional `frequency`.
 * @param {number} [limit=5] - Maximum number of suggestions to return.
 * @returns {Array<object>} Ranked top candidates.
 */
export function rankCandidates(candidates, limit = 5) {
  if (!Array.isArray(candidates)) {
    throw new TypeError("Candidates must be an array.");
  }

  if (!Number.isInteger(limit) || limit < 0) {
    throw new RangeError("Limit must be a non-negative integer.");
  }

  if (limit === 0 || candidates.length === 0) {
    return [];
  }

  return [...candidates].sort(compareCandidates).slice(0, limit);
}

export default rankCandidates;
