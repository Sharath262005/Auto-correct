import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { naiveLevenshtein, optimizedLevenshtein } from "../src/algorithms/index.js";

/**
 * Deterministic PRNG (LCG) so randomized equivalence checks are reproducible.
 */
function createSeededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function randomString(rand, alphabet, maxLen) {
  const len = Math.floor(rand() * (maxLen + 1));
  let out = "";
  for (let i = 0; i < len; i += 1) {
    out += alphabet[Math.floor(rand() * alphabet.length)];
  }
  return out;
}

describe("optimizedLevenshtein", () => {
  const knownCases = [
    ["diabetes", "diabetes", 0],
    ["diabetis", "diabetes", 1],
    ["cat", "cut", 1],
    ["book", "back", 2],
    ["abc", "abcd", 1],
    ["kitten", "sitting", 3],
    ["empty", "empty", 0]
  ];

  for (const [str1, str2, expected] of knownCases) {
    it(`matches expected and naive distance for ("${str1}", "${str2}") === ${expected}`, () => {
      const actual = optimizedLevenshtein(str1, str2);
      assert.equal(actual, expected);
      assert.equal(actual, naiveLevenshtein(str1, str2));
    });
  }

  it("handles empty strings symmetrically", () => {
    const emptyCases = [
      ["", "", 0],
      ["", "diabetes", 8],
      ["diabetes", "", 8],
      ["", "a", 1],
      ["a", "", 1]
    ];

    for (const [str1, str2, expected] of emptyCases) {
      const actual = optimizedLevenshtein(str1, str2);
      assert.equal(actual, expected);
      assert.equal(actual, naiveLevenshtein(str1, str2));
    }
  });

  it("matches naiveLevenshtein on medical terminology variations", () => {
    const medicalPairs = [
      ["astma", "asthma"],
      ["hypertention", "hypertension"],
      ["dermatites", "dermatitis"],
      ["neumonia", "pneumonia"],
      ["migrane", "migraine"],
      ["cardiomiopathy", "cardiomyopathy"],
      ["apendicitis", "appendicitis"],
      ["xyz", "hypertension"],
      ["hypertension", "xyz"],
      ["aaaa", "aa"]
    ];

    for (const [str1, str2] of medicalPairs) {
      assert.equal(
        optimizedLevenshtein(str1, str2),
        naiveLevenshtein(str1, str2),
        `Mismatch for ("${str1}", "${str2}")`
      );
      assert.equal(
        optimizedLevenshtein(str2, str1),
        naiveLevenshtein(str2, str1),
        `Symmetric mismatch for ("${str2}", "${str1}")`
      );
    }
  });

  it("produces identical results to naiveLevenshtein across 100 deterministic random pairs", () => {
    const rand = createSeededRandom(42);
    const alphabet = "abcde";

    for (let i = 0; i < 100; i += 1) {
      const str1 = randomString(rand, alphabet, 20);
      const str2 = randomString(rand, alphabet, 20);
      assert.equal(
        optimizedLevenshtein(str1, str2),
        naiveLevenshtein(str1, str2),
        `Mismatch on random pair #${i}: ("${str1}", "${str2}")`
      );
    }
  });

  it("throws TypeError on non-string inputs", () => {
    assert.throws(() => optimizedLevenshtein(null, "abc"), TypeError);
    assert.throws(() => optimizedLevenshtein("abc", undefined), TypeError);
    assert.throws(() => optimizedLevenshtein(123, "abc"), TypeError);
  });
});
