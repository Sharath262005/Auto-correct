import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";

const DATABASE_DIR = path.dirname(fileURLToPath(import.meta.url));
const BACKEND_ROOT = path.resolve(DATABASE_DIR, "../..");
const SCHEMA_URL = new URL("./schema.sql", import.meta.url);
const DEFAULT_DB_PATH = path.join(BACKEND_ROOT, "data", "medsearch.db");

let activeDb = null;

/**
 * Resolves a database path (`:memory:` or filesystem path) relative to backend root.
 * Uses writable `/tmp/medsearch.db` automatically when running in Vercel Functions.
 *
 * @param {string} [customPath] - Optional override path or `:memory:`.
 * @returns {string} Resolved SQLite path.
 */
export function resolveDatabasePath(customPath) {
  const configured = customPath ?? process.env.DB_PATH;
  if (!configured) {
    return process.env.VERCEL ? "/tmp/medsearch.db" : DEFAULT_DB_PATH;
  }
  if (configured === ":memory:") {
    return ":memory:";
  }
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(BACKEND_ROOT, configured);
}

/**
 * Applies schema.sql to an open SQLite connection.
 *
 * @param {import("better-sqlite3").Database} db - Open better-sqlite3 instance.
 */
export function initializeSchema(db) {
  const schemaSql = fs.readFileSync(SCHEMA_URL, "utf8");
  db.exec(schemaSql);
}

/**
 * Opens a SQLite database connection with foreign keys enabled and schema applied.
 *
 * @param {string} [customPath] - Database path or `:memory:`.
 * @returns {import("better-sqlite3").Database} Configured database instance.
 */
export function createDatabase(customPath) {
  const dbPath = resolveDatabasePath(customPath);
  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new Database(dbPath);
  db.pragma("foreign_keys = ON");
  if (dbPath !== ":memory:") {
    db.pragma("journal_mode = WAL");
  }

  initializeSchema(db);
  return db;
}

/**
 * Returns the shared application database connection, initializing it lazily.
 *
 * @returns {import("better-sqlite3").Database} Shared database instance.
 */
export function getDatabase() {
  if (!activeDb || !activeDb.open) {
    activeDb = createDatabase();
  }
  return activeDb;
}

/**
 * Closes the shared application database connection if open.
 */
export function closeDatabase() {
  if (activeDb && activeDb.open) {
    activeDb.close();
  }
  activeDb = null;
}

const BASE_TERM_SELECT = `
  SELECT
    t.id,
    t.term,
    t.category,
    t.definition,
    t.frequency,
    t.source_id,
    s.name AS source_name,
    s.url AS source_url
  FROM medical_terms t
  LEFT JOIN sources s ON s.id = t.source_id
`;

/**
 * Retrieves all medical terms joined with their source metadata so the search
 * service can operate purely in-memory without SQL queries.
 *
 * @param {import("better-sqlite3").Database} [db=getDatabase()] - Database connection.
 * @returns {Array<object>} Medical term records.
 */
export function getAllTerms(db = getDatabase()) {
  return db
    .prepare(`${BASE_TERM_SELECT} ORDER BY t.frequency DESC, t.term ASC`)
    .all();
}

/**
 * Retrieves medical terms optionally filtered by category (case-insensitive)
 * and ordered alphabetically for dictionary browsing.
 *
 * @param {string} [category] - Optional category filter.
 * @param {import("better-sqlite3").Database} [db=getDatabase()] - Database connection.
 * @returns {Array<object>} Matching medical term records.
 */
export function getTermsByCategory(category, db = getDatabase()) {
  if (category && category.trim() && category.trim().toLowerCase() !== "all") {
    return db
      .prepare(`${BASE_TERM_SELECT} WHERE LOWER(t.category) = LOWER(?) ORDER BY t.term ASC`)
      .all(category.trim());
  }

  return db
    .prepare(`${BASE_TERM_SELECT} ORDER BY t.term ASC`)
    .all();
}

/**
 * Retrieves all medical aliases joined with their canonical term and source info.
 *
 * @param {import("better-sqlite3").Database} [db=getDatabase()] - Database connection.
 * @returns {Array<object>} Alias records.
 */
export function getAllAliases(db = getDatabase()) {
  return db
    .prepare(
      `SELECT
         a.id,
         a.term_id,
         a.alias,
         t.term,
         t.category,
         t.definition,
         t.frequency,
         t.source_id,
         s.name AS source_name,
         s.url AS source_url
       FROM medical_aliases a
       INNER JOIN medical_terms t ON t.id = a.term_id
       LEFT JOIN sources s ON s.id = t.source_id
       ORDER BY a.alias ASC`
    )
    .all();
}

/**
 * Fetches full details for a single medical term by ID, including aliases and source.
 *
 * @param {number} id - Medical term primary key.
 * @param {import("better-sqlite3").Database} [db=getDatabase()] - Database connection.
 * @returns {object|null} Term record with `aliases` array or `null` if not found.
 */
export function getTermById(id, db = getDatabase()) {
  const termRow = db
    .prepare(`${BASE_TERM_SELECT} WHERE t.id = ?`)
    .get(id);

  if (!termRow) {
    return null;
  }

  const aliasRows = db
    .prepare(
      `SELECT alias
       FROM medical_aliases
       WHERE term_id = ?
       ORDER BY alias ASC`
    )
    .all(id);

  const documentRows = getDocuments({ termId: id }, db);

  return {
    ...termRow,
    aliases: aliasRows.map((row) => row.alias),
    documents: documentRows
  };
}

/**
 * Retrieves verified medical reference documents, optionally filtered by
 * category or linked `termId`.
 *
 * @param {object} [filters={}]
 * @param {string} [filters.category]
 * @param {number} [filters.termId]
 * @param {import("better-sqlite3").Database} [db=getDatabase()]
 * @returns {Array<object>}
 */
export function getDocuments(filters = {}, db = getDatabase()) {
  const conditions = [];
  const params = [];

  if (filters.category && filters.category.trim() && filters.category.trim().toLowerCase() !== "all") {
    conditions.push("LOWER(d.category) = LOWER(?)");
    params.push(filters.category.trim());
  }

  if (typeof filters.termId === "number" && Number.isInteger(filters.termId)) {
    conditions.push("d.term_id = ?");
    params.push(filters.termId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const rows = db
    .prepare(
      `SELECT
         d.id,
         d.term_id AS termId,
         t.term AS relatedTerm,
         d.title,
         d.category,
         d.document_type AS documentType,
         d.summary,
         d.key_points AS keyPointsJson,
         d.source_name AS sourceName,
         d.document_url AS documentUrl
       FROM medical_documents d
       LEFT JOIN medical_terms t ON t.id = d.term_id
       ${whereClause}
       ORDER BY d.category ASC, d.title ASC`
    )
    .all(...params);

  return rows.map(({ keyPointsJson, ...rest }) => ({
    ...rest,
    keyPoints: JSON.parse(keyPointsJson)
  }));
}

/**
 * Lists distinct medical categories alongside their term counts.
 *
 * @param {import("better-sqlite3").Database} [db=getDatabase()] - Database connection.
 * @returns {Array<{ category: string, termCount: number }>} Category summaries.
 */
export function getCategories(db = getDatabase()) {
  return db
    .prepare(
      `SELECT
         category,
         COUNT(*) AS termCount
       FROM medical_terms
       GROUP BY category
       ORDER BY category ASC`
    )
    .all();
}

/**
 * Records a user search interaction in SQLite.
 *
 * @param {object} entry
 * @param {string} entry.query
 * @param {string|null} [entry.selectedTerm=null]
 * @param {number|null} [entry.selectedTermId=null]
 * @param {string|null} [entry.matchType=null]
 * @param {import("better-sqlite3").Database} [db=getDatabase()]
 * @returns {object} Stored history row.
 */
export function saveSearchHistory(
  { query, selectedTerm = null, selectedTermId = null, matchType = null },
  db = getDatabase()
) {
  const info = db
    .prepare(
      `INSERT INTO search_history (query, selected_term, selected_term_id, match_type)
       VALUES (?, ?, ?, ?)`
    )
    .run(query, selectedTerm, selectedTermId, matchType);

  return db
    .prepare(
      `SELECT
         id,
         query,
         selected_term AS selectedTerm,
         selected_term_id AS selectedTermId,
         match_type AS matchType,
         created_at AS createdAt
       FROM search_history
       WHERE id = ?`
    )
    .get(info.lastInsertRowid);
}

/**
 * Fetches recent search history ordered newest-first.
 *
 * @param {number} [limit=50]
 * @param {import("better-sqlite3").Database} [db=getDatabase()]
 * @returns {Array<object>}
 */
export function getSearchHistory(limit = 50, db = getDatabase()) {
  return db
    .prepare(
      `SELECT
         id,
         query,
         selected_term AS selectedTerm,
         selected_term_id AS selectedTermId,
         match_type AS matchType,
         created_at AS createdAt
       FROM search_history
       ORDER BY id DESC
       LIMIT ?`
    )
    .all(limit);
}

/**
 * Deletes all stored search history rows.
 *
 * @param {import("better-sqlite3").Database} [db=getDatabase()]
 * @returns {{ deletedCount: number }}
 */
export function clearSearchHistory(db = getDatabase()) {
  const info = db.prepare("DELETE FROM search_history").run();
  return { deletedCount: info.changes };
}

/**
 * Persists a benchmark report in SQLite.
 *
 * @param {object} report
 * @param {import("better-sqlite3").Database} [db=getDatabase()]
 * @returns {{ id: number, createdAt: string }}
 */
export function saveBenchmarkResult(report, db = getDatabase()) {
  const info = db
    .prepare("INSERT INTO benchmark_runs (report_json) VALUES (?)")
    .run(JSON.stringify(report));

  return db
    .prepare(
      `SELECT id, created_at AS createdAt
       FROM benchmark_runs
       WHERE id = ?`
    )
    .get(info.lastInsertRowid);
}

/**
 * Retrieves the most recently persisted benchmark report, or `null` if none exists.
 *
 * @param {import("better-sqlite3").Database} [db=getDatabase()]
 * @returns {object|null}
 */
export function getLatestBenchmarkResult(db = getDatabase()) {
  const row = db
    .prepare(
      `SELECT id, report_json, created_at AS createdAt
       FROM benchmark_runs
       ORDER BY id DESC
       LIMIT 1`
    )
    .get();

  if (!row) {
    return null;
  }

  return {
    id: row.id,
    createdAt: row.createdAt,
    ...JSON.parse(row.report_json)
  };
}
