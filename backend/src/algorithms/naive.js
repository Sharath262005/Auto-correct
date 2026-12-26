/**
 * Computes the Levenshtein edit distance between two strings using a full
 * 2D Dynamic Programming matrix (O(m * n) time, O(m * n) auxiliary space).
 *
 * @param {string} str1 - Source string.
 * @param {string} str2 - Target string.
 * @returns {number} Minimum edit operations (insert, delete, substitute).
 */
function naiveLevenshtein(str1, str2) {
  if (typeof str1 !== "string" || typeof str2 !== "string") {
    throw new TypeError("Both inputs to naiveLevenshtein must be strings.");
  }

  const m = str1.length;
  const n = str2.length;

  // Allocate (m + 1) x (n + 1) matrix so index 0 represents the empty prefix.
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 0; i <= m; i += 1) {
    dp[i][0] = i;
  }

  for (let j = 0; j <= n; j += 1) {
    dp[0][j] = j;
  }

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      if (str1[i - 1] === str2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(
          dp[i - 1][j],     // Deletion
          dp[i][j - 1],     // Insertion
          dp[i - 1][j - 1]  // Substitution
        );
      }
    }
  }

  return dp[m][n];
}

export default naiveLevenshtein;
