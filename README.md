# MedSearch (AutoCorrect – Medical Spelling Correction Engine)

> **Repository Status:** Full-stack backend (`Express 5` + `SQLite` + `Levenshtein DP`) and frontend (`React 18` + `Vite` + `Recharts`) are implemented, tested (`52` backend tests passing, frontend build passing), and benchmarked up to `100,000` dictionary terms.

---

## 1. Project Overview

**MedSearch** is a medical terminology search and spelling correction engine built around **Levenshtein Edit Distance** using **Dynamic Programming (DP)**. The engine compares a potentially misspelled or partial medical query against a SQLite-backed medical dictionary, resolves exact aliases separately from spelling typos, and ranks candidate corrections by **edit distance** and **term frequency**.

To evaluate algorithmic trade-offs empirically, the backend implements and benchmarks two versions of Levenshtein Edit Distance:
1. **Naive Approach (`src/algorithms/naive.js`):** Full 2D Dynamic Programming matrix of size $(M + 1) \times (L + 1)$.
2. **Optimized Approach (`src/algorithms/optimized.js`):** Length-based candidate pruning (`|M - L| > T`) combined with space-optimized **Rolling-Row Dynamic Programming** of size $O(\min(M, L))$.

The frontend provides an interactive medical search experience with improved suggestion handling, alias resolution, and spelling correction. Users can explore medical terms through search suggestions and access relevant medical terminology information.

---

## 2. Core Algorithm & Recurrence Relation

**Levenshtein Edit Distance** between two strings $A$ (length $M$) and $B$ (length $L$) is the minimum number of single-character edits (**insertion**, **deletion**, **substitution**, each cost `1`) required to transform $A$ into $B$.

### Base Cases

```text
dp[i][0] = i    for all 0 <= i <= M   (i deletions)
dp[0][j] = j    for all 0 <= j <= L   (j insertions)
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

### Length-Based Candidate Filtering & Ranking

- **Safe Length Pruning:** Because each insertion or deletion alters length by 1, any candidate satisfying $|M - L| > T$ cannot achieve distance $\le T$ and is skipped in $O(1)$ time before running DP.
- **Two-Level Ranking:** Suggestions are ordered strictly by `(edit_distance ASC, term_frequency DESC, term ASC)` so a higher-frequency term never outranks a closer spelling match.
- **Alias & Prefix Separation:** Exact medical aliases
  (e.g., `"high blood pressure"` → `"hypertension"`)
  resolve through dedicated alias lookup. Partial prefixes
  (`>= 2` characters, e.g., `"dia"` → `"diabetes"`) are
  displayed separately from Levenshtein spelling candidates.
  Improved suggestion handling provides clearer results
  for medical terminology searches.

---

## 3. Complexity Comparison

| Aspect | Naive Approach | Optimized Approach |
| :--- | :--- | :--- |
| **DP Table Representation** | Full 2D matrix of size $(M + 1) \times (L + 1)$ | Two rolling 1D rows of size $\min(M, L) + 1$ |
| **Worst-Case Time Complexity** | $O(V \times M \times L)$ | $O(V \times M \times L)$ |
| **DP Auxiliary Space** | $O(M \times L)$ | $O(\min(M, L))$ |
| **Output Correctness** | Exact Levenshtein distance | Identical to Naive (`Exact Parity: true`) |

---

## 4. Benchmark Results (`npm run benchmark`)

Measured in Node.js across 5 queries (`diabetis`, `astma`, `hypertention`, `migrane`, `dermatites`) with `maxDistance = 2` and length-based pre-filtering:

| Dictionary Size | Naive Time (ms) | Optimized Time (ms) | Naive DP Cells | Optimized DP Cells | DP Calls | Pruned (`\|m-n\| > 2`) | Parity |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| 1,000 | 18.552 | 7.931 | 269,927 | 45,134 | 2,129 | 2,871 | `true` |
| 5,000 | 32.072 | 16.339 | 1,240,030 | 199,050 | 8,951 | 16,049 | `true` |
| 10,000 | 59.947 | 30.683 | 2,411,943 | 381,730 | 16,882 | 33,118 | `true` |
| 50,000 | 260.494 | 130.426 | 10,290,957 | 1,578,756 | 67,444 | 182,556 | `true` |
| 100,000 | 491.115 | 220.096 | 19,305,697 | 2,927,682 | 123,464 | 376,536 | `true` |

---

## 5. Technologies & Project Structure

- **Backend:** Node.js (ESM), Express 5, SQLite (`better-sqlite3`), Zod v4, CORS, dotenv, `node:test`
- **Frontend:** React 18, Vite 6, React Router, Axios, Recharts, Lucide React

```text
MedSearch/
├── backend/
│   ├── benchmark/runBenchmark.js
│   ├── src/
│   │   ├── algorithms/       # naive.js, optimized.js, index.js
│   │   ├── controllers/      # searchController.js, termController.js
│   │   ├── database/         # connection.js, schema.sql, seed.js
│   │   ├── middleware/       # errorHandler.js
│   │   ├── routes/           # searchRoutes.js, termRoutes.js
│   │   ├── services/         # searchService.js, rankingService.js
│   │   ├── app.js
│   │   └── server.js
│   └── tests/                # naive, optimized, search, database, api tests
└── frontend/
    ├── src/
    │   ├── components/       # Navbar, Footer, SearchBar, SuggestionList/Item, MedicalTermCard, CategoryFilter, Loading, ErrorMessage, ErrorBoundary
    │   ├── hooks/            # useDebounce.js
    │   ├── pages/            # Home, SearchResults, Dictionary, History, Benchmark
    │   ├── services/         # api.js (Axios + AbortController helpers)
    │   ├── styles/           # global.css, navbar.css, search.css, dashboard.css
    │   ├── App.jsx
    │   └── main.jsx
    └── tests/                # api.test.js
```

---

## 6. Installation and Execution

### Clone

```bash
git clone https://github.com/Sharath262005/Auto-correct.git
cd Auto-correct
```

### 1. Backend (`http://localhost:3000`)

```powershell
cd backend
cp .env.example .env
npm install
npm run seed
npm test
npm run benchmark
npm run dev
```

### 2. Frontend (`http://localhost:5173`)

```powershell
cd frontend
cp .env.example .env
npm install
npm test
npm run build
npm run dev
```

---

## 7. REST API Endpoints

- `GET /api/health` — Backend and SQLite database health status
- `GET /api/search/suggest?q=diabetis` — Debounced spelling corrections, alias match, and prefix matches
- `GET /api/search?q=diabetes` — Exact term, alias resolution, fuzzy suggestions, or prefix matches
- `GET /api/terms?category=Endocrinology` — Dictionary terms with optional specialty filter
- `GET /api/terms/:id` — Full medical term details, aliases, and source attribution
- `GET /api/categories` — Distinct medical specialties and term counts
- `GET /api/history`, `POST /api/history`, `DELETE /api/history` — Persistent SQLite search history
- `POST /api/benchmark/run`, `GET /api/benchmark/results` — Naive vs optimized DP benchmark runner and persisted latest report

---

## 8. Future Improvements

- **BK-Tree or Trie Indexing:** Replace linear dictionary scanning with a Burkhard–Keller (BK) tree or Trie-based traversal.
- **Damerau–Levenshtein Extension:** Treat adjacent character transpositions as a single edit operation (cost `1`).
- **Context-Aware Ranking:** Incorporate bigram/n-gram context alongside unigram frequency.
