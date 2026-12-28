import axios from "axios";

/**
 * Resolves the backend API base URL for Vite dev, Node tests, and single-project production builds.
 *
 * @param {Record<string, unknown>} [env] - Environment flags (defaults to Vite `import.meta.env`).
 * @returns {string} Resolved Axios `baseURL`.
 */
export function resolveApiBaseUrl(env = import.meta.env) {
  if (env?.VITE_API_URL) {
    return env.VITE_API_URL;
  }
  if (env?.PROD) {
    return "/api";
  }
  return "http://localhost:3000/api";
}

const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  headers: {
    "Content-Type": "application/json"
  },
  timeout: 10000
});

/**
 * Checks whether an Axios error was triggered by request cancellation.
 */
export function isRequestCanceled(error) {
  return (
    axios.isCancel(error) ||
    error?.code === "ERR_CANCELED" ||
    error?.name === "CanceledError"
  );
}

/**
 * Extracts a user-friendly error message from an Axios failure.
 */
export function getErrorMessage(error, fallback = "Unable to complete the request.") {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (!error?.response) {
    return "Cannot reach the MedSearch backend server. Please verify your connection or try again shortly.";
  }
  return error.message || fallback;
}

/**
 * GET /api/search/suggest?q=...
 */
export async function fetchSuggestions(query, { limit = 5, signal } = {}) {
  const response = await api.get("/search/suggest", {
    params: { q: query, limit },
    signal
  });
  return response.data;
}

/**
 * GET /api/search?q=...
 */
export async function searchMedicalTerm(query, { limit = 5, signal } = {}) {
  const response = await api.get("/search", {
    params: { q: query, limit },
    signal
  });
  return response.data;
}

/**
 * GET /api/terms/:id
 */
export async function fetchTermById(id, { signal } = {}) {
  const response = await api.get(`/terms/${id}`, { signal });
  return response.data;
}

/**
 * GET /api/terms?category=...
 */
export async function fetchTerms({ category, signal } = {}) {
  const params = category && category !== "All" ? { category } : undefined;
  const response = await api.get("/terms", { params, signal });
  return response.data;
}

/**
 * GET /api/categories
 */
export async function fetchCategories({ signal } = {}) {
  const response = await api.get("/categories", { signal });
  return response.data;
}

/**
 * GET /api/documents?category=...&termId=...
 */
export async function fetchDocuments({ category, termId, signal } = {}) {
  const params = {};
  if (category && category !== "All") {
    params.category = category;
  }
  if (termId) {
    params.termId = termId;
  }
  const response = await api.get("/documents", {
    params: Object.keys(params).length > 0 ? params : undefined,
    signal
  });
  return response.data;
}

/**
 * POST /api/history
 */
export async function saveHistoryEntry({ query, selectedTerm = null, selectedTermId = null, matchType = null }) {
  const response = await api.post("/history", {
    query,
    selectedTerm,
    selectedTermId,
    matchType
  });
  return response.data;
}

/**
 * GET /api/history
 */
export async function fetchHistory({ limit = 50, signal } = {}) {
  const response = await api.get("/history", { params: { limit }, signal });
  return response.data;
}

/**
 * DELETE /api/history
 */
export async function clearHistory() {
  const response = await api.delete("/history");
  return response.data;
}

/**
 * POST /api/benchmark/run
 */
export async function runBenchmark({ sizes, maxDistance, queries } = {}, { signal } = {}) {
  const payload = {
    ...(sizes ? { sizes } : {}),
    ...(maxDistance !== undefined ? { maxDistance } : {}),
    ...(queries ? { queries } : {})
  };
  const response = await api.post("/benchmark/run", payload, {
    signal,
    timeout: 60000
  });
  return response.data;
}

/**
 * GET /api/benchmark/results
 */
export async function fetchBenchmarkResults({ signal } = {}) {
  const response = await api.get("/benchmark/results", { signal });
  return response.data;
}

export default api;
