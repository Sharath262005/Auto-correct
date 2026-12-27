import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createDatabase, getAllTerms } from "../src/database/connection.js";
import { seedDatabase, VERIFIED_TERMS } from "../src/database/seed.js";
import { createApp } from "../src/app.js";

async function startTestServer(app) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  return {
    server,
    baseUrl: `http://127.0.0.1:${address.port}`
  };
}

describe("MedSearch Express API", () => {
  let db;
  let server;
  let baseUrl;

  beforeEach(async () => {
    db = createDatabase(":memory:");
    seedDatabase(db);
    const app = createApp({ db });
    const started = await startTestServer(app);
    server = started.server;
    baseUrl = started.baseUrl;
  });

  afterEach(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (db && db.open) {
      db.close();
    }
  });

  it("GET / returns API info and available endpoints", async () => {
    const res = await fetch(`${baseUrl}/`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.status, "running");
    assert.ok(Array.isArray(body.endpoints));
    assert.ok(body.endpoints.includes("GET /api/health"));
  });

  it("GET /api/health returns backend and database status", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.status, "ok");
    assert.equal(body.database.connected, true);
    assert.equal(body.database.termsCount, VERIFIED_TERMS.length);
  });

  it("GET /api/search/suggest returns spelling suggestions for misspelled queries", async () => {
    const res = await fetch(`${baseUrl}/api/search/suggest?q=diabetis`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.query, "diabetis");
    assert.equal(body.aliasMatch, null);
    assert.equal(body.suggestions[0].term, "diabetes");
    assert.equal(body.suggestions[0].distance, 1);
  });

  it("GET /api/search/suggest returns prefixMatches for partial queries like dia without altering Levenshtein suggestions", async () => {
    const res = await fetch(`${baseUrl}/api/search/suggest?q=dia`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.deepEqual(body.suggestions, []);
    assert.ok(Array.isArray(body.prefixMatches));
    assert.equal(body.prefixMatches[0].term, "diabetes");

    const searchRes = await fetch(`${baseUrl}/api/search?q=dia`);
    const searchBody = await searchRes.json();
    assert.equal(searchRes.status, 200);
    assert.equal(searchBody.matchType, "prefix");
    assert.equal(searchBody.prefixMatches[0].term, "diabetes");
  });

  it("GET /api/search/suggest returns aliasSuggestions for partial and misspelled phrases like high and high blood presure", async () => {
    const partialRes = await fetch(`${baseUrl}/api/search/suggest?q=high`);
    const partialBody = await partialRes.json();

    assert.equal(partialRes.status, 200);
    assert.ok(Array.isArray(partialBody.aliasSuggestions));
    assert.ok(partialBody.aliasSuggestions.some((item) => item.term === "hypertension" && item.alias === "high blood pressure"));
    assert.ok(partialBody.aliasSuggestions.some((item) => item.term === "diabetes" && item.alias === "high blood sugar"));

    const typoRes = await fetch(`${baseUrl}/api/search/suggest?q=high%20blood%20presure`);
    const typoBody = await typoRes.json();

    assert.equal(typoRes.status, 200);
    assert.equal(typoBody.aliasSuggestions[0].term, "hypertension");
    assert.equal(typoBody.aliasSuggestions[0].alias, "high blood pressure");
    assert.equal(typoBody.aliasSuggestions[0].distance, 1);

    const searchRes = await fetch(`${baseUrl}/api/search?q=high`);
    const searchBody = await searchRes.json();
    assert.equal(searchRes.status, 200);
    assert.equal(searchBody.matchType, "alias_suggestion");
    assert.ok(searchBody.aliasSuggestions.some((item) => item.term === "hypertension"));
  });

  it("GET /api/search/suggest resolves exact medical aliases separately from typos", async () => {
    const res = await fetch(`${baseUrl}/api/search/suggest?q=high%20blood%20pressure`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.ok(body.aliasMatch);
    assert.equal(body.aliasMatch.term, "hypertension");
    assert.deepEqual(body.suggestions, []);
  });

  it("GET /api/search returns exact medical information and alias lookups", async () => {
    const exactRes = await fetch(`${baseUrl}/api/search?q=diabetes`);
    const exactBody = await exactRes.json();

    assert.equal(exactRes.status, 200);
    assert.equal(exactBody.matchType, "exact");
    assert.equal(exactBody.result.term, "diabetes");
    assert.ok(Array.isArray(exactBody.result.aliases));
    assert.ok(exactBody.result.aliases.includes("high blood sugar"));

    const aliasRes = await fetch(`${baseUrl}/api/search?q=high%20blood%20pressure`);
    const aliasBody = await aliasRes.json();

    assert.equal(aliasRes.status, 200);
    assert.equal(aliasBody.matchType, "alias");
    assert.equal(aliasBody.aliasMatched, "high blood pressure");
    assert.equal(aliasBody.result.term, "hypertension");
    assert.deepEqual(aliasBody.suggestions, []);

    const fuzzyRes = await fetch(`${baseUrl}/api/search?q=migrane`);
    const fuzzyBody = await fuzzyRes.json();

    assert.equal(fuzzyRes.status, 200);
    assert.equal(fuzzyBody.matchType, "fuzzy");
    assert.equal(fuzzyBody.result, null);
    assert.equal(fuzzyBody.suggestions[0].term, "migraine");

    const noneRes = await fetch(`${baseUrl}/api/search?q=zzzznotamedicalterm`);
    const noneBody = await noneRes.json();

    assert.equal(noneRes.status, 200);
    assert.equal(noneBody.matchType, "none");
    assert.equal(noneBody.result, null);
    assert.deepEqual(noneBody.suggestions, []);
  });

  it("supports expanded medical terms, aliases, and custom limit on search endpoints", async () => {
    const suggestRes = await fetch(`${baseUrl}/api/search/suggest?q=psorisis&limit=2`);
    const suggestBody = await suggestRes.json();

    assert.equal(suggestRes.status, 200);
    assert.equal(suggestBody.suggestions[0].term, "psoriasis");
    assert.equal(suggestBody.suggestions[0].distance, 1);
    assert.ok(suggestBody.suggestions.length <= 2);

    const aliasRes = await fetch(`${baseUrl}/api/search?q=high%20cholesterol`);
    const aliasBody = await aliasRes.json();

    assert.equal(aliasRes.status, 200);
    assert.equal(aliasBody.matchType, "alias");
    assert.equal(aliasBody.result.term, "hyperlipidemia");
  });

  it("GET /api/terms returns all terms and supports category filtering", async () => {
    const allRes = await fetch(`${baseUrl}/api/terms`);
    const allBody = await allRes.json();

    assert.equal(allRes.status, 200);
    assert.equal(allBody.category, "All");
    assert.equal(allBody.count, VERIFIED_TERMS.length);
    assert.equal(allBody.terms.length, VERIFIED_TERMS.length);

    const endoRes = await fetch(`${baseUrl}/api/terms?category=endocrinology`);
    const endoBody = await endoRes.json();
    const expectedEndo = VERIFIED_TERMS.filter((t) => t.category === "Endocrinology").length;

    assert.equal(endoRes.status, 200);
    assert.equal(endoBody.count, expectedEndo);
    assert.ok(endoBody.terms.every((t) => t.category === "Endocrinology"));
  });

  it("GET /api/terms/:id returns term details or 404 / 400 appropriately", async () => {
    const diabetes = getAllTerms(db).find((t) => t.term === "diabetes");

    const okRes = await fetch(`${baseUrl}/api/terms/${diabetes.id}`);
    const okBody = await okRes.json();
    assert.equal(okRes.status, 200);
    assert.equal(okBody.term, "diabetes");
    assert.ok(okBody.aliases.includes("diabetes mellitus"));

    const notFoundRes = await fetch(`${baseUrl}/api/terms/999999`);
    assert.equal(notFoundRes.status, 404);

    const badIdRes = await fetch(`${baseUrl}/api/terms/abc`);
    const badIdBody = await badIdRes.json();
    assert.equal(badIdRes.status, 400);
    assert.equal(badIdBody.error, "ValidationError");
  });

  it("GET /api/categories returns distinct medical categories with counts", async () => {
    const res = await fetch(`${baseUrl}/api/categories`);
    const body = await res.json();

    const expectedEndoCount = VERIFIED_TERMS.filter(
      (item) => item.category === "Endocrinology"
    ).length;

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(body.categories));
    assert.ok(body.categories.some((c) => c.category === "Endocrinology" && c.termCount === expectedEndoCount));
  });

  it("GET /api/documents returns verified medical documents with optional filtering", async () => {
    const allRes = await fetch(`${baseUrl}/api/documents`);
    const allBody = await allRes.json();

    assert.equal(allRes.status, 200);
    assert.ok(allBody.count >= 20);
    assert.ok(Array.isArray(allBody.documents[0].keyPoints));

    const cardioRes = await fetch(`${baseUrl}/api/documents?category=Cardiology`);
    const cardioBody = await cardioRes.json();

    assert.equal(cardioRes.status, 200);
    assert.ok(cardioBody.count >= 1);
    assert.ok(cardioBody.documents.every((d) => d.category === "Cardiology"));
  });

  it("POST /api/benchmark/run persists results and GET /api/benchmark/results returns latest run", async () => {
    const emptyRes = await fetch(`${baseUrl}/api/benchmark/results`);
    const emptyBody = await emptyRes.json();
    assert.equal(emptyRes.status, 200);
    assert.equal(emptyBody.hasResults, false);
    assert.deepEqual(emptyBody.results, []);

    const res = await fetch(`${baseUrl}/api/benchmark/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sizes: [50, 100], maxDistance: 2 })
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.hasResults, true);
    assert.equal(body.results.length, 2);
    assert.equal(body.results[0].dictionarySize, 50);
    assert.equal(body.results[0].outputsMatch, true);
    assert.ok(body.results[0].optimized.dpCellsAllocated < body.results[0].naive.dpCellsAllocated);
    assert.equal(body.results[0].optimized.dpComputations, body.results[0].naive.dpComputations);
    assert.equal(body.results[0].optimized.candidatesFiltered, body.results[0].naive.candidatesFiltered);

    const latestRes = await fetch(`${baseUrl}/api/benchmark/results`);
    const latestBody = await latestRes.json();
    assert.equal(latestRes.status, 200);
    assert.equal(latestBody.hasResults, true);
    assert.equal(latestBody.results.length, 2);
    assert.equal(latestBody.results[1].dictionarySize, 100);
  });

  it("POST /api/history, GET /api/history, and DELETE /api/history manage search history", async () => {
    const diabetes = getAllTerms(db).find((t) => t.term === "diabetes");

    const createRes = await fetch(`${baseUrl}/api/history`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: "diabetis",
        selectedTerm: "diabetes",
        selectedTermId: diabetes.id,
        matchType: "suggestion"
      })
    });
    const createBody = await createRes.json();
    assert.equal(createRes.status, 201);
    assert.equal(createBody.item.query, "diabetis");
    assert.equal(createBody.item.selectedTerm, "diabetes");

    const listRes = await fetch(`${baseUrl}/api/history`);
    const listBody = await listRes.json();
    assert.equal(listRes.status, 200);
    assert.equal(listBody.count, 1);
    assert.equal(listBody.history[0].query, "diabetis");

    const badRes = await fetch(`${baseUrl}/api/history`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "   " })
    });
    assert.equal(badRes.status, 400);

    const delRes = await fetch(`${baseUrl}/api/history`, { method: "DELETE" });
    const delBody = await delRes.json();
    assert.equal(delRes.status, 200);
    assert.equal(delBody.cleared, true);
    assert.equal(delBody.deletedCount, 1);

    const afterClearRes = await fetch(`${baseUrl}/api/history`);
    const afterClearBody = await afterClearRes.json();
    assert.equal(afterClearBody.count, 0);
  });

  it("returns 400 ValidationError for missing or blank search query", async () => {
    const blankRes = await fetch(`${baseUrl}/api/search/suggest?q=`);
    const blankBody = await blankRes.json();

    assert.equal(blankRes.status, 400);
    assert.equal(blankBody.error, "ValidationError");

    const missingRes = await fetch(`${baseUrl}/api/search`);
    const missingBody = await missingRes.json();

    assert.equal(missingRes.status, 400);
    assert.equal(missingBody.error, "ValidationError");
    assert.equal(missingBody.details[0].message, "Query parameter 'q' is required.");
  });

  it("returns 404 NotFoundError for unknown routes", async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    const body = await res.json();

    assert.equal(res.status, 404);
    assert.equal(body.error, "NotFoundError");
  });
});
