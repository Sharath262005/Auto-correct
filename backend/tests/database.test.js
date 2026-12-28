import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  createDatabase,
  resolveDatabasePath,
  getAllTerms,
  getAllAliases,
  getTermById,
  getCategories,
  getDocuments
} from "../src/database/connection.js";
import {
  seedDatabase,
  VERIFIED_SOURCES,
  VERIFIED_TERMS,
  VERIFIED_DOCUMENTS
} from "../src/database/seed.js";
import { searchMedicalTerms, lookupMedicalTerm } from "../src/services/searchService.js";

describe("SQLite database integration", () => {
  let db;

  beforeEach(() => {
    db = createDatabase(":memory:");
  });

  afterEach(() => {
    if (db && db.open) {
      db.close();
    }
  });

  it("enforces foreign key constraints", () => {
    assert.equal(db.pragma("foreign_keys", { simple: true }), 1);

    assert.throws(
      () =>
        db
          .prepare("INSERT INTO medical_aliases (term_id, alias) VALUES (?, ?)")
          .run(99999, "orphan alias"),
      /FOREIGN KEY constraint failed/
    );
  });

  it("seeds verified sources, terms, and aliases idempotently", () => {
    const first = seedDatabase(db);
    const second = seedDatabase(db);

    assert.equal(first.sourcesCount, VERIFIED_SOURCES.length);
    assert.equal(first.termsCount, VERIFIED_TERMS.length);
    assert.equal(first.documentsCount, VERIFIED_DOCUMENTS.length);
    assert.deepEqual(second, first);
  });

  it("retrieves dictionary terms and feeds searchMedicalTerms without SQL inside searchService", () => {
    seedDatabase(db);

    const terms = getAllTerms(db);
    const suggestions = searchMedicalTerms("diabetis", terms);

    assert.ok(suggestions.length >= 1);
    assert.equal(suggestions[0].term, "diabetes");
    assert.equal(suggestions[0].distance, 1);
    assert.equal(suggestions[0].category, "Endocrinology");
    assert.equal(suggestions[0].source_name, "MedlinePlus (NIH)");
  });

  it("resolves medical aliases retrieved from SQLite separately from spelling typos", () => {
    seedDatabase(db);

    const terms = getAllTerms(db);
    const aliases = getAllAliases(db);
    const aliasResult = lookupMedicalTerm("High Blood Pressure", terms, { aliases });

    assert.equal(aliasResult.exactMatch, null);
    assert.ok(aliasResult.aliasMatch);
    assert.equal(aliasResult.aliasMatch.term, "hypertension");
    assert.equal(aliasResult.aliasMatch.category, "Cardiology");
    assert.deepEqual(aliasResult.suggestions, []);

    const expandedAlias = lookupMedicalTerm("low blood sugar", terms, { aliases });
    assert.equal(expandedAlias.aliasMatch.term, "hypoglycemia");
  });

  it("fetches single term details with aliases and distinct category counts", () => {
    seedDatabase(db);

    const terms = getAllTerms(db);
    const diabetes = terms.find((item) => item.term === "diabetes");
    assert.ok(diabetes);

    const details = getTermById(diabetes.id, db);
    assert.equal(details.term, "diabetes");
    assert.ok(details.aliases.includes("high blood sugar"));
    assert.ok(Array.isArray(details.documents));
    assert.ok(details.documents.length >= 1);
    assert.equal(details.source_name, "MedlinePlus (NIH)");
    assert.equal(getTermById(999999, db), null);

    const cardioDocs = getDocuments({ category: "Cardiology" }, db);
    assert.ok(cardioDocs.length >= 1);
    assert.ok(cardioDocs.every((doc) => doc.category === "Cardiology"));

    const expectedEndoCount = VERIFIED_TERMS.filter(
      (item) => item.category === "Endocrinology"
    ).length;
    const categories = getCategories(db);
    const endocrinology = categories.find((c) => c.category === "Endocrinology");
    assert.ok(endocrinology);
    assert.equal(endocrinology.termCount, expectedEndoCount);
  });

  it("uses writable /tmp/medsearch.db default path when running on Vercel", () => {
    const prevVercel = process.env.VERCEL;
    const prevDbPath = process.env.DB_PATH;
    try {
      delete process.env.DB_PATH;
      process.env.VERCEL = "1";
      assert.equal(resolveDatabasePath(), "/tmp/medsearch.db");
    } finally {
      if (prevVercel === undefined) {
        delete process.env.VERCEL;
      } else {
        process.env.VERCEL = prevVercel;
      }
      if (prevDbPath !== undefined) {
        process.env.DB_PATH = prevDbPath;
      }
    }
  });
});
