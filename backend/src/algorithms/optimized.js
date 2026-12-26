/**
 * Computes the Levenshtein edit distance between two strings using rolling-row
 * Dynamic Programming (O(m * n) time, O(min(m, n)) auxiliary space).
 *
 * @param {string} str1 - Source string.
 * @param {string} str2 - Target string.
 * @returns {number} Minimum edit operations (insert, delete, substitute).
 */
function optimizedLevenshtein(str1, str2) {
  if (typeof str1 !== "string" || typeof str2 !== "string") {
    throw new TypeError("Both inputs to optimizedLevenshtein must be strings.");
  }

  // Keep the shorter string along columns so row arrays take O(min(m, n)) space.
  let longStr = str1;
  let shortStr = str2;
  if (longStr.length < shortStr.length) {
    longStr = str2;
    shortStr = str1;
  }

  const m = longStr.length;
  const n = shortStr.length;

  if (n === 0) {
    return m;
  }

  let prev = new Array(n + 1);
  let curr = new Array(n + 1);

  for (let j = 0; j <= n; j += 1) {
    prev[j] = j;
  }

  for (let i = 1; i <= m; i += 1) {
    curr[0] = i;

    for (let j = 1; j <= n; j += 1) {
      if (longStr[i - 1] === shortStr[j - 1]) {
        curr[j] = prev[j - 1];
      } else {
        curr[j] = 1 + Math.min(
          prev[j],     // Deletion
          curr[j - 1], // Insertion
          prev[j - 1]  // Substitution
        );
      }
    }

    // Reuse the two allocated row buffers across iterations.
    [prev, curr] = [curr, prev];
  }

  return prev[n];
}

export default optimizedLevenshtein;
