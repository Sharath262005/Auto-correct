import { describe, it } from "node:test";
import assert from "node:assert/strict";
import naiveLevenshtein from "../src/algorithms/naive.js";

describe("naiveLevenshtein", () => {
  const assignmentCases = [
    ["diabetes", "diabetes", 0],
    ["diabetis", "diabetes", 1],
    ["cat", "cut", 1],
    ["book", "back", 2],
    ["abc", "abcd", 1],
    ["kitten", "sitting", 3],
    ["empty", "empty", 0]
  ];

  for (const [str1, str2, expected] of assignmentCases) {
    it(`computes distance("${str1}", "${str2}") === ${expected}`, () => {
      assert.equal(naiveLevenshtein(str1, str2), expected);
    });
  }

  it("handles actual empty strings", () => {
    assert.equal(naiveLevenshtein("", ""), 0);
    assert.equal(naiveLevenshtein("", "diabetes"), 8);
    assert.equal(naiveLevenshtein("diabetes", ""), 8);
    assert.equal(naiveLevenshtein("", "a"), 1);
    assert.equal(naiveLevenshtein("a", ""), 1);
  });

  it("throws TypeError on non-string inputs", () => {
    assert.throws(() => naiveLevenshtein(null, "abc"), TypeError);
    assert.throws(() => naiveLevenshtein("abc", undefined), TypeError);
  });
});
