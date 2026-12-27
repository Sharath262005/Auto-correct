PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS sources (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    url TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS medical_terms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    term TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    definition TEXT NOT NULL,
    frequency INTEGER DEFAULT 0,
    source_id INTEGER,
    FOREIGN KEY (source_id)
        REFERENCES sources(id)
        ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS medical_aliases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    term_id INTEGER NOT NULL,
    alias TEXT NOT NULL,
    FOREIGN KEY (term_id)
        REFERENCES medical_terms(id)
        ON DELETE CASCADE,
    UNIQUE (term_id, alias)
);

CREATE INDEX IF NOT EXISTS idx_medical_terms_category
    ON medical_terms(category);

CREATE INDEX IF NOT EXISTS idx_medical_aliases_alias
    ON medical_aliases(alias COLLATE NOCASE);

CREATE TABLE IF NOT EXISTS search_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    query TEXT NOT NULL,
    selected_term TEXT,
    selected_term_id INTEGER,
    match_type TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (selected_term_id)
        REFERENCES medical_terms(id)
        ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS benchmark_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    report_json TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS medical_documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    term_id INTEGER,
    title TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    document_type TEXT NOT NULL,
    summary TEXT NOT NULL,
    key_points TEXT NOT NULL,
    source_name TEXT NOT NULL,
    document_url TEXT NOT NULL,
    FOREIGN KEY (term_id)
        REFERENCES medical_terms(id)
        ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_medical_documents_category
    ON medical_documents(category);
