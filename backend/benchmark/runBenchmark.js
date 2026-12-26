import path from "node:path";
import { fileURLToPath } from "node:url";
import { performance } from "node:perf_hooks";
import naiveLevenshtein from "../src/algorithms/naive.js";
import optimizedLevenshtein from "../src/algorithms/optimized.js";
import { searchWithMetrics } from "../src/services/searchService.js";
import { VERIFIED_TERMS } from "../src/database/seed.js";

export const DEFAULT_BENCHMARK_SIZES = [1000, 5000, 10000, 50000, 100000];
export const DEFAULT_BENCHMARK_QUERIES = [
  "diabetis",
  "astma",
  "hypertention",
  "migrane",
  "dermatites"
];

const MEDICAL_PREFIXES = [
  "cardio", "neuro", "gastro", "hema", "derma",
  "pulmo", "nephro", "osteo", "hepato", "endo",
  "opthal", "oto", "arthro", "myo", "enceph"
];

const MEDICAL_SUFFIXES = [
  "itis", "osis", "pathy", "algia", "emia",
  "oma", "ectomy", "plasty", "megaly", "stenosis",
  "penia", "uria", "lysis", "sclerosis", "trophy"
];

/**
 * Generates a deterministic synthetic dictionary of `size` unique terms,
 * starting with the verified MedSearch seed terms and filling the remainder
 * with realistic medical-length compounds.
 *
 * @param {number} size - Number of dictionary entries.
 * @returns {Array<{ term: string, frequency: number }>}
 */
export function buildBenchmarkDictionary(size) {
  const entries = VERIFIED_TERMS.slice(0, size).map((item) => ({
    term: item.term,
    frequency: item.frequency
  }));

  const seen = new Set(entries.map((item) => item.term));
  let idx = 0;

  while (entries.length < size) {
    const prefix = MEDICAL_PREFIXES[idx % MEDICAL_PREFIXES.length];
    const suffix = MEDICAL_SUFFIXES[Math.floor(idx / MEDICAL_PREFIXES.length) % MEDICAL_SUFFIXES.length];
    const tag = Math.floor(idx / (MEDICAL_PREFIXES.length * MEDICAL_SUFFIXES.length));
    const term = tag === 0 ? `${prefix}${suffix}` : `${prefix}${suffix}${tag}`;

    if (!seen.has(term)) {
      seen.add(term);
      entries.push({
        term,
        frequency: 10 + (idx % 900)
      });
    }
    idx += 1;
  }

  return entries;
}

/**
 * Runs a set of queries against a single dictionary using a given distance
 * implementation, measuring execution time, heap delta, DP calls,
 * filtered candidate count, and exact theoretical cell allocations.
 */
function benchmarkAlgorithm({ name, distanceFn, isNaive, dictionary, queries, maxDistance }) {
  const instrumentedDistanceFn = isNaive
    ? (a, b) => {
        totalAllocatedCells += (a.length + 1) * (b.length + 1);
        return distanceFn(a, b);
      }
    : (a, b) => {
        const minLen = Math.min(a.length, b.length);
        totalAllocatedCells += minLen === 0 ? 0 : 2 * (minLen + 1);
        return distanceFn(a, b);
      };

  let totalAllocatedCells = 0;
  let totalDpComputations = 0;
  let totalCandidatesFiltered = 0;
  const queryOutputs = [];

  if (typeof globalThis.gc === "function") {
    globalThis.gc();
  }
  const heapBefore = process.memoryUsage().heapUsed;
  const startMs = performance.now();

  for (const query of queries) {
    const run = searchWithMetrics(query, dictionary, {
      maxDistance,
      distanceFn: instrumentedDistanceFn
    });
    totalDpComputations += run.dpComputations;
    totalCandidatesFiltered += run.candidatesFiltered;
    queryOutputs.push({
      query,
      results: run.results.map((item) => ({
        term: item.term,
        distance: item.distance,
        frequency: item.frequency
      }))
    });
  }

  const executionTimeMs = Number((performance.now() - startMs).toFixed(3));
  const heapAfter = process.memoryUsage().heapUsed;
  const heapDeltaBytes = heapAfter - heapBefore;

  return {
    algorithm: name,
    executionTimeMs,
    heapDeltaBytes,
    dpCellsAllocated: totalAllocatedCells,
    dpComputations: totalDpComputations,
    candidatesFiltered: totalCandidatesFiltered,
    queryOutputs
  };
}

/**
 * Runs the naive vs optimized DP benchmark across dictionary sizes.
 * Both algorithms run on the exact same query set and dictionaries, and
 * output parity is asserted for every query at every scale.
 *
 * @param {object} [options={}]
 * @param {number[]} [options.sizes]
 * @param {string[]} [options.queries]
 * @param {number} [options.maxDistance=2]
 */
export function runBenchmark(options = {}) {
  const sizes = options.sizes ?? DEFAULT_BENCHMARK_SIZES;
  const queries = options.queries ?? DEFAULT_BENCHMARK_QUERIES;
  const maxDistance = options.maxDistance ?? 2;

  const results = [];

  for (const size of sizes) {
    const dictionary = buildBenchmarkDictionary(size);

    const naive = benchmarkAlgorithm({
      name: "naive",
      distanceFn: naiveLevenshtein,
      isNaive: true,
      dictionary,
      queries,
      maxDistance
    });

    const optimized = benchmarkAlgorithm({
      name: "optimized",
      distanceFn: optimizedLevenshtein,
      isNaive: false,
      dictionary,
      queries,
      maxDistance
    });

    const outputsMatch =
      JSON.stringify(naive.queryOutputs) === JSON.stringify(optimized.queryOutputs);

    results.push({
      dictionarySize: size,
      queriesCount: queries.length,
      maxDistance,
      outputsMatch,
      naive: {
        executionTimeMs: naive.executionTimeMs,
        heapDeltaBytes: naive.heapDeltaBytes,
        dpCellsAllocated: naive.dpCellsAllocated,
        dpComputations: naive.dpComputations,
        candidatesFiltered: naive.candidatesFiltered
      },
      optimized: {
        executionTimeMs: optimized.executionTimeMs,
        heapDeltaBytes: optimized.heapDeltaBytes,
        dpCellsAllocated: optimized.dpCellsAllocated,
        dpComputations: optimized.dpComputations,
        candidatesFiltered: optimized.candidatesFiltered
      }
    });
  }

  return {
    complexityNote:
      "Both naive and optimized Levenshtein algorithms share O(mn) worst-case time complexity; rolling-row optimization reduces auxiliary space from O(mn) to O(min(m, n)).",
    queries,
    maxDistance,
    gcExposed: typeof globalThis.gc === "function",
    results
  };
}

const isDirectExecution =
  process.argv[1] &&
  path.resolve(process.argv[1]).toLowerCase() ===
    fileURLToPath(import.meta.url).toLowerCase();

if (isDirectExecution) {
  const report = runBenchmark();
  console.log("MedSearch Levenshtein Benchmark");
  console.log(report.complexityNote);
  console.log(`Queries (${report.queries.length}): ${report.queries.join(", ")} | maxDistance=${report.maxDistance}`);
  console.table(
    report.results.map((row) => ({
      Terms: row.dictionarySize,
      "Naive Time (ms)": row.naive.executionTimeMs,
      "Opt Time (ms)": row.optimized.executionTimeMs,
      "Naive DP Cells": row.naive.dpCellsAllocated,
      "Opt DP Cells": row.optimized.dpCellsAllocated,
      "DP Calls": row.optimized.dpComputations,
      "Pruned": row.optimized.candidatesFiltered,
      "Exact Parity": row.outputsMatch
    }))
  );
}
