# AutoCorrect – Intelligent Spelling Correction Engine

> **Repository Status:** This repository is currently initialized with documentation (`README.md`). Source code, dictionary datasets, and benchmarking scripts have not yet been committed.

---

## 1. Project Title and Overview

**AutoCorrect – Intelligent Spelling Correction Engine** is a spelling correction system designed around **Levenshtein Edit Distance** computed via **Dynamic Programming (DP)**. The engine compares a misspelled or unknown query word against a reference dictionary, identifies candidate corrections within an edit-distance threshold, and ranks suggestions using both **edit distance** and **word frequency**.

To balance algorithmic correctness with practical efficiency on large vocabularies, the project contrasts two implementations:
1. **Naive Approach:** Full Dynamic Programming matrix evaluation across every word in the dictionary.
2. **Optimized Approach:** Length-based candidate filtering combined with space-optimized **Rolling Row Dynamic Programming**.

---

## 2. Problem Statement

Typographical errors—such as missing characters, extra characters, or mistyped letters—degrade search quality, text processing pipelines, and user experience. Given a potentially misspelled query string and a dictionary of valid words with associated usage frequencies, the system must:
- Quantify the similarity between the query and dictionary words accurately.
- Filter out obviously irrelevant dictionary entries before performing expensive character-level comparisons.
- Minimize auxiliary memory usage during edit-distance computation.
- Rank valid suggestions so the most likely intended word appears first.

---

## 3. Project Objectives

- Implement exact **Levenshtein Edit Distance** using Dynamic Programming supporting insertion, deletion, and substitution operations.
- Build a **Naive Full Dictionary DP** baseline for correctness verification and performance comparison.
- Build an **Optimized Engine** incorporating **length-based candidate filtering** and **rolling-row DP**.
- Rank correction candidates deterministically by **edit distance (ascending)** and **word frequency (descending)**.
- Analyze and benchmark both approaches across progressively larger dictionary sizes (from 1,000 to 5,00,000 words) to measure practical runtime, DP evaluations skipped, and auxiliary memory usage.

---

## 4. Core Algorithm: Levenshtein Edit Distance

**Levenshtein Edit Distance** between two strings $A$ (of length $M$) and $B$ (of length $L$) is defined as the minimum number of single-character edit operations required to transform string $A$ into string $B$.

The three permitted single-character operations are:
- **Insertion:** Add a character.
- **Deletion:** Remove a character.
- **Substitution:** Replace one character with another.

Each operation has a unit cost of `1` (and matching characters have a cost of `0`).

---

## 5. Dynamic Programming Recurrence Relation

Let $dp[i][j]$ represent the Levenshtein Edit Distance between the prefix $A[0 \dots i-1]$ (first $i$ characters of query $A$) and the prefix $B[0 \dots j-1]$ (first $j$ characters of dictionary word $B$), where $0 \le i \le M$ and $0 \le j \le L$.

### Base Cases

```text
dp[i][0] = i    for all 0 <= i <= M   (i deletions to convert A[0..i-1] to empty string)
dp[0][j] = j    for all 0 <= j <= L   (j insertions to convert empty string to B[0..j-1])
```

### Recurrence Relation

For $1 \le i \le M$ and $1 \le j \le L$:

```text
If A[i - 1] == B[j - 1]:
    dp[i][j] = dp[i - 1][j - 1]
Else:
    dp[i][j] = 1 + min(
        dp[i][j - 1],      // Insertion
        dp[i - 1][j],      // Deletion
        dp[i - 1][j - 1]   // Substitution
    )
```

The final Levenshtein Edit Distance between $A$ and $B$ is stored in `dp[M][L]`.

---

## 6. Explanation of Insertion, Deletion and Substitution

When transforming prefix $A[0 \dots i-1]$ into $B[0 \dots j-1]$ and $A[i-1] \neq B[j-1]$:

| Operation | Transition | Meaning |
| :--- | :--- | :--- |
| **Insertion** | `dp[i][j - 1] + 1` | Transform $A[0 \dots i-1]$ into $B[0 \dots j-2]$, then insert $B[j-1]$. |
| **Deletion** | `dp[i - 1][j] + 1` | Delete $A[i-1]$ from $A$, then transform $A[0 \dots i-2]$ into $B[0 \dots j-1]$. |
| **Substitution** | `dp[i - 1][j - 1] + 1` | Transform $A[0 \dots i-2]$ into $B[0 \dots j-2]$, then substitute $A[i-1]$ with $B[j-1]$. |

If $A[i-1] == B[j-1]$, no edit operation is needed for the current characters, so the cost carries directly from `dp[i - 1][j - 1]`.

---

## 7. Implementation Approaches

### Naive Approach: Full Dictionary DP
- Iterates through every word in the dictionary of size $V$.
- Allocates and fills a full $(M + 1) \times (L + 1)$ DP table for every dictionary word.
- Retains words whose computed edit distance is within the allowed threshold $T$ (or selects top-ranked candidates).
- Simple to implement and serves as a reference baseline, but performs unnecessary DP evaluations on words that cannot possibly fall within threshold $T$ and uses $O(M \times L)$ auxiliary space per comparison.

### Optimized Approach: Candidate Filtering + Rolling Row DP
- **Step 1 (Pre-filtering):** Applies a constant-time length check before running DP. Any dictionary word whose length differs from the query length by more than threshold $T$ is immediately skipped.
- **Step 2 (Rolling Row DP):** For surviving candidates, computes the exact Levenshtein Edit Distance using only two 1D rows (or a single 1D row with a saved diagonal variable) of size $\min(M, L) + 1$ instead of a full 2D matrix.
- Produces identical edit distances to the naive approach while reducing practical DP work and auxiliary memory footprint.

---

## 8. Length-Based Candidate Filtering

Let $T$ be the maximum allowable edit distance threshold. Since each insertion or deletion changes string length by at most `1`, transforming a query of length $M$ into a dictionary word of length $L$ requires at least $|M - L|$ insertions or deletions.

Therefore, if:

```text
|Length(query) - Length(word)| > T
```

it is mathematically impossible for the Levenshtein Edit Distance between `query` and `word` to be $\le T$. Such dictionary words are pruned in $O(1)$ time without invoking the DP solver.

---

## 9. Rolling Row DP Optimization

In the standard 2D DP recurrence, computing row `i` (`dp[i][*]`) only depends on values from the current row (`dp[i][j - 1]`) and the immediately preceding row (`dp[i - 1][j]`, `dp[i - 1][j - 1]`). Older rows `0 ... i - 2` are never referenced again.

By maintaining only two 1D arrays—`prev` and `curr`—and orienting the inner loop along the shorter string ($\min(M, L)$):
- Auxiliary space drops from $O(M \times L)$ to $O(\min(M, L))$.
- Cache locality improves because the working arrays fit comfortably in CPU L1 cache.
- The computed value `dp[M][L]` remains exact.

---

## 10. Suggestion Ranking using Edit Distance and Word Frequency

When multiple dictionary words satisfy the edit distance threshold $T$, suggestions are ranked using a two-level comparator:

1. **Primary Key – Edit Distance (Ascending):** Words requiring fewer edits to match the query are ranked higher (e.g., distance `1` before distance `2`).
2. **Secondary Key – Word Frequency (Descending):** Among words tied at the same edit distance, more frequently occurring words in the reference corpus are ranked higher.

```text
Sort Key: (edit_distance ASC, word_frequency DESC)
```

---

## 11. Algorithm Workflow

```text
+-----------------------------------+
|      Input: Query Word & T        |
+-----------------------------------+
                  |
                  v
+-----------------------------------+
|  Exact Match Check in Dictionary  |
+-----------------------------------+
         |                 |
       Found           Not Found
         |                 |
         v                 v
+----------------+  +---------------------------------------+
| Return Query   |  | Iterate Over Dictionary Words (V)     |
| (Distance = 0) |  +---------------------------------------+
+----------------+                     |
                                       v
                    +---------------------------------------+
                    | Length Filter:                        |
                    | |Length(query) - Length(word)| > T ?  |
                    +---------------------------------------+
                           |                     |
                          Yes                    No
                           |                     |
                           v                     v
                    +-------------+   +-----------------------------+
                    | Skip Word   |   | Compute Edit Distance using |
                    | (Pruned)    |   | Rolling Row DP: O(min(M,L)) |
                    +-------------+   +-----------------------------+
                                                 |
                                                 v
                                      +-----------------------------+
                                      | Edit Distance <= T ?        |
                                      +-----------------------------+
                                            |               |
                                           Yes              No
                                            |               |
                                            v               v
                                      +-----------+   +-----------+
                                      | Add to    |   | Discard   |
                                      | Candidates|   |           |
                                      +-----------+   +-----------+
                                            |
                                            v
                    +---------------------------------------+
                    | Rank Candidates:                      |
                    | 1. Edit Distance (Ascending)          |
                    | 2. Word Frequency (Descending)        |
                    +---------------------------------------+
                                       |
                                       v
                    +---------------------------------------+
                    | Output Top-K Spelling Suggestions     |
                    +---------------------------------------+
```

---

## 12. Time and Space Complexity Analysis

Let:
- $V$ = Number of words in the dictionary
- $M$ = Length of the query word
- $L$ = Length of a dictionary word

| Metric | Naive Approach (Full Dictionary DP) | Optimized Approach (Length Filter + Rolling Row DP) |
| :--- | :--- | :--- |
| **Worst-Case Time Complexity** | $O(V \times M \times L)$ | $O(V \times M \times L)$ |
| **DP Auxiliary Space Complexity** | $O(M \times L)$ | $O(\min(M, L))$ |

### Why Both Share the Same Worst-Case Time Complexity
Both the Naive and Optimized approaches have a theoretical worst-case time complexity of **$O(V \times M \times L)$**. If every word in the dictionary happens to satisfy $|M - L| \le T$ (for example, when all dictionary words have similar lengths or $T$ is large), the length filter cannot prune any entries, and the DP routine still executes across all $V$ words in $O(M \times L)$ time per word.

In practice, however:
- **Length-based candidate filtering** eliminates a substantial fraction of dictionary words in $O(1)$ time per word, drastically reducing the actual number of DP evaluations performed.
- **Rolling row DP** reduces auxiliary memory per comparison from $O(M \times L)$ down to $O(\min(M, L))$, avoiding 2D matrix allocations.

---

## 13. Naive vs Optimized Comparison

| Aspect | Naive Approach | Optimized Approach |
| :--- | :--- | :--- |
| **Dictionary Traversal** | Evaluates DP on all $V$ words | Skips words where $\|M - L\| > T$ |
| **DP Table Representation** | Full 2D matrix of size $(M + 1) \times (L + 1)$ | Rolling 1D rows of size $\min(M, L) + 1$ |
| **Worst-Case Time** | $O(V \times M \times L)$ | $O(V \times M \times L)$ |
| **Practical Runtime** | Higher due to unfiltered DP calls | Lower due to $O(1)$ length pruning and better cache locality |
| **DP Auxiliary Space** | $O(M \times L)$ | $O(\min(M, L))$ |
| **Output Correctness** | Exact Levenshtein distance | Exact Levenshtein distance (identical results within threshold $T$) |

---

## 14. Sample Input and Output

> **Note:** The example below illustrates the expected input/output behavior according to the engine's specification. Executable output will be updated once the implementation is committed.

### Sample Input

```text
Query Word       : "recieve"
Max Distance (T) : 2
Top-K            : 3
```

### Sample Output (Illustrative)

```text
Input Query: "recieve"
Suggestions (sorted by Edit Distance ASC, Frequency DESC):
1. "receive"   (Edit Distance: 2, Frequency: 45210)
2. "relieve"   (Edit Distance: 2, Frequency: 12840)
3. "deceive"   (Edit Distance: 2, Frequency: 6420)
```

---

## 15. Benchmarking Strategy

To evaluate practical gains between the Naive and Optimized implementations, benchmarking is planned across five progressive dictionary sizes:

### Planned Benchmark Datasets
- **1,000 words**
- **10,000 words**
- **50,000 words**
- **1,00,000 words**
- **5,00,000 words**

### Metrics to Measure
1. **Execution Time:** Total wall-clock time per query and average latency across a test query set.
2. **Number of DP Calculations:** Total DP cell/word evaluations executed vs. skipped.
3. **Candidates Eliminated Through Filtering:** Percentage and count of dictionary words pruned by $|Length(query) - Length(word)| > T$.
4. **Peak Auxiliary Memory:** Maximum memory allocated for DP structures during execution.

### Benchmark Results

> **Status: Pending** — Benchmarking scripts and empirical measurements have not yet been implemented or executed in this repository.

| Dataset Size | Naive Execution Time | Optimized Execution Time | DP Calculations (Naive vs Optimized) | Candidates Eliminated | Peak Auxiliary Memory |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1,000 words | *Pending* | *Pending* | *Pending* | *Pending* | *Pending* |
| 10,000 words | *Pending* | *Pending* | *Pending* | *Pending* | *Pending* |
| 50,000 words | *Pending* | *Pending* | *Pending* | *Pending* | *Pending* |
| 1,00,000 words | *Pending* | *Pending* | *Pending* | *Pending* | *Pending* |
| 5,00,000 words | *Pending* | *Pending* | *Pending* | *Pending* | *Pending* |

---

## 16. Algorithm Trade-offs and Limitations

- **Linear Dictionary Scan in Worst Case:** Even with length filtering, the engine scans the dictionary linearly ($O(V)$) per query; for very large vocabularies with uniform word lengths, runtime still scales linearly with $V$.
- **Adjacent Transpositions:** Standard Levenshtein distance treats a single adjacent swap (e.g., `teh` $\to$ `the`) as **2 operations** (one deletion + one insertion, or two substitutions) rather than 1 operation (as in Damerau–Levenshtein distance).
- **No Phonetic or Context Awareness:** Ranking relies purely on character edit distance and unigram word frequency; it does not account for surrounding sentence context or phonetic similarity (e.g., `fone` $\to$ `phone`).
- **Threshold Sensitivity:** Setting threshold $T$ too small may miss heavily misspelled words, while setting $T$ too large reduces the effectiveness of length-based filtering.

---

## 17. Technologies Used

- **Core Algorithm:** Levenshtein Edit Distance, Dynamic Programming (2D Matrix & Rolling Row)
- **Version Control:** Git & GitHub
- **Implementation Language / Runtime:** *Pending — source files have not yet been committed to this repository.*

---

## 18. Project Structure

Currently, the repository contains only this documentation file:

```text
Auto-correct/
└── README.md
```

*Source code, dictionary data files, tests, and benchmarking scripts will be documented here once added.*

---

## 19. Installation and Execution Instructions

1. **Clone the repository:**

   ```bash
   git clone https://github.com/Sharath262005/Auto-correct.git
   cd Auto-correct
   ```

2. **Build and Run:**

   > **Pending:** Implementation source files are not yet present in the repository. Build and execution commands will be added once the codebase is committed.

---

## Screenshots

> **Placeholder:** No screenshots are available yet. Screenshots of the CLI/UI output and benchmark visualizations will be added here once the implementation and evaluation are complete.

---

## 20. Future Improvements

- **BK-Tree or Trie Indexing:** Replace linear dictionary scanning with a Burkhard–Keller (BK) tree or Trie-based DP traversal to prune subtrees by triangle inequality.
- **Damerau–Levenshtein Extension:** Support adjacent character transposition as a single edit operation (cost `1`).
- **Keyboard Proximity Weighting:** Assign lower substitution costs for keys physically adjacent on a QWERTY keyboard.
- **Context-Aware Ranking:** Incorporate bigram/n-gram language models alongside unigram frequency for better disambiguation.
- **Automated Benchmark Suite:** Implement reproducible scripts to populate the 1,000 to 5,00,000-word benchmark table.
