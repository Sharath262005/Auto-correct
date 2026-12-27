import { describe, it } from "node:test";
import assert from "node:assert/strict";
import naiveLevenshtein from "../src/algorithms/naive.js";
import { rankCandidates } from "../src/services/rankingService.js";
import {
  normalizeQuery,
  resolveAlias,
  searchMedicalTerms,
  findPrefixMatches,
  findAliasSuggestions,
  searchWithMetrics,
  lookupMedicalTerm
} from "../src/services/searchService.js";

const sampleDictionary = [
  { term: "diabetes", frequency: 900 },
  { term: "asthma", frequency: 500 },
  { term: "migraine", frequency: 400 },
  { term: "hypertension", frequency: 700 },
  { term: "dermatitis", frequency: 300 }
];

const sampleAliases = [
  { alias: "high blood pressure", term: "hypertension" },
  { alias: "sugar disease", term: "diabetes" }
];

describe("searchService and rankingService", () => {
  it("normalizes search queries by trimming, lowercasing, and collapsing whitespace", () => {
    assert.equal(normalizeQuery("  DiAbEtIs  "), "diabetis");
    assert.equal(normalizeQuery("  High   Blood   Pressure "), "high blood pressure");
    assert.equal(normalizeQuery("   "), "");
  });

  it("suggests diabetes as the top match for diabetis", () => {
    const results = searchMedicalTerms("diabetis", sampleDictionary);
    assert.equal(results.length, 1);
    assert.equal(results[0].term, "diabetes");
    assert.equal(results[0].distance, 1);
    assert.equal(results[0].frequency, 900);
  });

  it("handles uppercase and surrounding whitespace in queries", () => {
    const results = searchMedicalTerms("  DIABETIS  ", sampleDictionary);
    assert.equal(results[0].term, "diabetes");
    assert.equal(results[0].distance, 1);
  });

  it("returns an empty array for blank or whitespace-only queries", () => {
    assert.deepEqual(searchMedicalTerms("", sampleDictionary), []);
    assert.deepEqual(searchMedicalTerms("   ", sampleDictionary), []);
  });

  it("never lets high frequency outrank a smaller edit distance", () => {
    const dictionary = [
      { term: "diabetes", frequency: 10 },
      { term: "diabete", frequency: 999999 },
      { term: "diabeticus", frequency: 500000 }
    ];

    const results = searchMedicalTerms("diabetis", dictionary, { maxDistance: 2 });
    assert.equal(results[0].term, "diabetes");
    assert.equal(results[0].distance, 1);
    assert.equal(results[1].term, "diabete");
    assert.equal(results[1].distance, 2);
    assert.equal(results[2].term, "diabeticus");
    assert.equal(results[2].distance, 2);
  });

  it("uses term frequency as a secondary ranking criterion when edit distances tie", () => {
    const dictionary = [
      { term: "cut", frequency: 100 },
      { term: "bat", frequency: 800 },
      { term: "cot", frequency: 450 }
    ];

    const results = searchMedicalTerms("cat", dictionary, { maxDistance: 1 });
    assert.deepEqual(
      results.map((item) => item.term),
      ["bat", "cot", "cut"]
    );
  });

  it("returns at most the top 5 candidates by default", () => {
    const dictionary = [
      { term: "cara", frequency: 100 },
      { term: "carb", frequency: 200 },
      { term: "carc", frequency: 300 },
      { term: "card", frequency: 400 },
      { term: "care", frequency: 500 },
      { term: "carl", frequency: 600 },
      { term: "carp", frequency: 700 }
    ];

    const results = searchMedicalTerms("car", dictionary, { maxDistance: 1 });
    assert.equal(results.length, 5);
    assert.deepEqual(
      results.map((item) => item.term),
      ["carp", "carl", "care", "card", "carc"]
    );
  });

  it("resolves exact medical aliases separately from spelling candidates", () => {
    const aliasHit = resolveAlias("  High   Blood Pressure ", sampleAliases, sampleDictionary);
    assert.ok(aliasHit);
    assert.equal(aliasHit.term, "hypertension");
    assert.equal(aliasHit.frequency, 700);

    // Aliases should not be matched as character-level typos when searching terms directly
    const directSearch = searchMedicalTerms("high blood pressure", sampleDictionary);
    assert.deepEqual(directSearch, []);

    const lookup = lookupMedicalTerm("High Blood Pressure", sampleDictionary, {
      aliases: sampleAliases
    });
    assert.equal(lookup.exactMatch, null);
    assert.equal(lookup.aliasMatch.term, "hypertension");
    assert.deepEqual(lookup.suggestions, []);
  });

  it("supports plain object and Map alias collections", () => {
    const objectHit = resolveAlias("sugar disease", { "sugar disease": "diabetes" }, sampleDictionary);
    assert.equal(objectHit.term, "diabetes");

    const mapHit = resolveAlias(
      "high blood pressure",
      new Map([["high blood pressure", "hypertension"]]),
      sampleDictionary
    );
    assert.equal(mapHit.term, "hypertension");
  });

  it("handles exact term lookup alongside fallback spelling suggestions", () => {
    const exact = lookupMedicalTerm("Diabetes", sampleDictionary, { aliases: sampleAliases });
    assert.equal(exact.exactMatch.term, "diabetes");
    assert.equal(exact.aliasMatch, null);
    assert.equal(exact.suggestions[0].term, "diabetes");
    assert.equal(exact.suggestions[0].distance, 0);

    const typo = lookupMedicalTerm("migrane", sampleDictionary, { aliases: sampleAliases });
    assert.equal(typo.exactMatch, null);
    assert.equal(typo.aliasMatch, null);
    assert.equal(typo.suggestions[0].term, "migraine");
    assert.equal(typo.suggestions[0].distance, 1);
  });

  it("prunes length-incompatible terms before computing DP and matches naiveLevenshtein results", () => {
    const optimizedMetrics = searchWithMetrics("diabetis", sampleDictionary, { maxDistance: 2 });
    const naiveMetrics = searchWithMetrics("diabetis", sampleDictionary, {
      maxDistance: 2,
      distanceFn: naiveLevenshtein
    });

    // "hypertension" has length 12; |8 - 12| = 4 > 2 so it must be pruned by length filter.
    assert.equal(optimizedMetrics.candidatesFiltered, 1);
    assert.equal(optimizedMetrics.dpComputations, 4);
    assert.deepEqual(optimizedMetrics.results, naiveMetrics.results);
  });

  it("finds prefix matches separately without altering Levenshtein suggestions", () => {
    assert.deepEqual(findPrefixMatches("d", sampleDictionary), []);
    const matches = findPrefixMatches("dia", sampleDictionary);
    assert.equal(matches.length, 1);
    assert.equal(matches[0].term, "diabetes");

    // Levenshtein spelling search for 3-char "dia" remains strict whole-word distance (maxDistance 1)
    assert.deepEqual(searchMedicalTerms("dia", sampleDictionary), []);
  });

  it("finds partial and misspelled alias suggestions like high and high blood presure", () => {
    const richAliases = [
      { alias: "high blood pressure", term: "hypertension", frequency: 700 },
      { alias: "high blood sugar", term: "diabetes", frequency: 900 }
    ];

    const partial = findAliasSuggestions("high", richAliases);
    assert.equal(partial.length, 2);
    assert.equal(partial[0].alias, "high blood sugar");
    assert.equal(partial[0].term, "diabetes");
    assert.equal(partial[1].alias, "high blood pressure");
    assert.equal(partial[1].term, "hypertension");

    const typo = findAliasSuggestions("high blood presure", richAliases);
    assert.equal(typo.length, 1);
    assert.equal(typo[0].alias, "high blood pressure");
    assert.equal(typo[0].term, "hypertension");
    assert.equal(typo[0].distance, 1);
  });

  it("validates invalid inputs in rankingService and searchService", () => {
    assert.throws(() => rankCandidates("not-an-array"), TypeError);
    assert.throws(() => rankCandidates([], -1), RangeError);
    assert.throws(() => searchMedicalTerms(123, sampleDictionary), TypeError);
    assert.throws(() => searchMedicalTerms("diabetes", "not-an-array"), TypeError);
    assert.throws(() => searchMedicalTerms("diabetes", sampleDictionary, { maxDistance: -1 }), RangeError);
    assert.throws(() => searchMedicalTerms("diabetes", sampleDictionary, { limit: -2 }), RangeError);
  });
});
