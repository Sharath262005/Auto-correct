import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Info } from "lucide-react";
import SearchBar from "../components/SearchBar.jsx";
import SuggestionList from "../components/SuggestionList.jsx";
import MedicalTermCard from "../components/MedicalTermCard.jsx";
import Loading from "../components/Loading.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import useDebounce from "../hooks/useDebounce.js";
import {
  fetchSuggestions,
  fetchTermById,
  saveHistoryEntry,
  isRequestCanceled,
  getErrorMessage
} from "../services/api.js";

const SAMPLE_QUERIES = ["diabetis", "psorisis", "high blood pressure", "migrane"];

function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 250);

  const [suggestions, setSuggestions] = useState([]);
  const [prefixMatches, setPrefixMatches] = useState([]);
  const [aliasMatch, setAliasMatch] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const [selectedTerm, setSelectedTerm] = useState(null);
  const [selectedContext, setSelectedContext] = useState({ query: "", alias: null });

  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isLoadingTerm, setIsLoadingTerm] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const suggestAbortRef = useRef(null);
  const activeTermAbortRef = useRef(null);

  const trimmedQuery = query.trim();
  const trimmedDebounced = debouncedQuery.trim();

  // Immediately clear stale suggestions/errors when the input is emptied.
  useEffect(() => {
    if (!trimmedQuery) {
      suggestAbortRef.current?.abort();
      activeTermAbortRef.current?.abort();
      setSuggestions([]);
      setPrefixMatches([]);
      setAliasMatch(null);
      setHasSearched(false);
      setIsSuggesting(false);
      setIsLoadingTerm(false);
      setErrorMessage("");
    }
  }, [trimmedQuery]);

  // Fetch debounced suggestions only after debouncedQuery settles.
  useEffect(() => {
    if (!trimmedDebounced) {
      return undefined;
    }

    suggestAbortRef.current?.abort();
    const controller = new AbortController();
    suggestAbortRef.current = controller;
    let isCurrent = true;

    async function loadSuggestions() {
      setIsSuggesting(true);
      setErrorMessage("");

      try {
        const data = await fetchSuggestions(trimmedDebounced, {
          signal: controller.signal
        });

        if (!isCurrent) {
          return;
        }

        setAliasMatch(data.aliasMatch ?? null);
        setSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
        setPrefixMatches(Array.isArray(data.prefixMatches) ? data.prefixMatches : []);
        setHasSearched(true);
      } catch (error) {
        if (!isCurrent || isRequestCanceled(error)) {
          return;
        }
        setSuggestions([]);
        setPrefixMatches([]);
        setAliasMatch(null);
        setErrorMessage(getErrorMessage(error));
      } finally {
        if (isCurrent) {
          setIsSuggesting(false);
        }
      }
    }

    loadSuggestions();

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [trimmedDebounced, retryCount]);

  // Clean up any in-flight term detail request on unmount.
  useEffect(() => {
    return () => {
      activeTermAbortRef.current?.abort();
    };
  }, []);

  const loadTermDetails = async (termId, fallbackData, aliasLabel = null, matchType = "suggestion") => {
    activeTermAbortRef.current?.abort();
    const controller = new AbortController();
    activeTermAbortRef.current = controller;

    setIsLoadingTerm(true);
    setErrorMessage("");

    try {
      const details = await fetchTermById(termId, { signal: controller.signal });
      if (controller.signal.aborted) {
        return;
      }
      setSelectedTerm(details);
      setSelectedContext({ query: trimmedQuery || details.term, alias: aliasLabel });
      saveHistoryEntry({
        query: trimmedQuery || details.term,
        selectedTerm: details.term,
        selectedTermId: details.id,
        matchType: aliasLabel ? "alias" : matchType
      }).catch(() => {});
    } catch (error) {
      if (isRequestCanceled(error)) {
        return;
      }
      if (fallbackData) {
        setSelectedTerm(fallbackData);
        setSelectedContext({ query: trimmedQuery || fallbackData.term, alias: aliasLabel });
      } else {
        setErrorMessage(getErrorMessage(error));
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoadingTerm(false);
      }
    }
  };

  // User clicks a spelling suggestion: keep their typed query unchanged.
  const handleSelectSuggestion = (suggestion) => {
    if (suggestion.id) {
      loadTermDetails(suggestion.id, suggestion, null, "suggestion");
    } else {
      setSelectedTerm(suggestion);
      setSelectedContext({ query: trimmedQuery, alias: null });
    }
  };

  // User clicks a prefix autocomplete match: keep typed query unchanged.
  const handleSelectPrefix = (match) => {
    if (match.id) {
      loadTermDetails(match.id, match, null, "prefix");
    } else {
      setSelectedTerm(match);
      setSelectedContext({ query: trimmedQuery, alias: null });
    }
  };

  // User clicks an alias match banner: keep typed query unchanged and display target term.
  const handleSelectAlias = (matchedAlias) => {
    if (matchedAlias.term_id) {
      loadTermDetails(matchedAlias.term_id, matchedAlias, matchedAlias.alias, "alias");
    } else {
      setSelectedTerm(matchedAlias);
      setSelectedContext({ query: trimmedQuery, alias: matchedAlias.alias });
    }
  };

  // Explicit form submission navigates to dedicated SearchResults page.
  const handleSearchSubmit = (rawQuery) => {
    const cleanQuery = rawQuery.trim();
    if (!cleanQuery) {
      setErrorMessage("Please enter a medical term or alias to search.");
      return;
    }
    navigate(`/search?q=${encodeURIComponent(cleanQuery)}`);
  };

  const showInitialInstructions =
    !trimmedQuery && !selectedTerm && !isSuggesting && !errorMessage;

  const isShortPrefixWithoutMatch =
    trimmedQuery.length > 0 &&
    trimmedQuery.length < 2 &&
    !isSuggesting &&
    !isLoadingTerm &&
    !errorMessage &&
    !aliasMatch &&
    suggestions.length === 0 &&
    prefixMatches.length === 0 &&
    !selectedTerm;

  const showEmptyState =
    trimmedQuery.length >= 2 &&
    hasSearched &&
    !isSuggesting &&
    !isLoadingTerm &&
    !errorMessage &&
    !aliasMatch &&
    suggestions.length === 0 &&
    prefixMatches.length === 0 &&
    !selectedTerm;

  return (
    <section className="page-container home-page">
      <div className="hero-section">
        <span className="hero-badge">Medical Terminology Assistant</span>
        <h1 className="hero-title">MedSearch</h1>
        <p className="hero-description">
          Search verified medical conditions, resolve common aliases, and catch
          spelling mistakes accurately using server-side Levenshtein Edit Distance.
        </p>

        <div className="search-box-area">
          <SearchBar
            value={query}
            onChange={(nextValue) => {
              setQuery(nextValue);
              if (!nextValue.trim()) {
                setSelectedTerm(null);
              }
            }}
            onSubmit={handleSearchSubmit}
          />

          {showInitialInstructions && (
            <div className="sample-queries">
              <span className="sample-label">Try searching:</span>
              {SAMPLE_QUERIES.map((example) => (
                <button
                  key={example}
                  type="button"
                  className="sample-chip"
                  onClick={() => setQuery(example)}
                >
                  {example}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="results-region">
          {errorMessage && (
            <ErrorMessage
              message={errorMessage}
              onRetry={() => setRetryCount((c) => c + 1)}
            />
          )}

          {isSuggesting && <Loading message="Checking medical terminology..." />}

          {!isSuggesting && (aliasMatch || suggestions.length > 0 || prefixMatches.length > 0) && (
            <SuggestionList
              query={trimmedQuery}
              suggestions={suggestions}
              prefixMatches={prefixMatches}
              aliasMatch={aliasMatch}
              selectedId={selectedTerm?.id ?? null}
              onSelectSuggestion={handleSelectSuggestion}
              onSelectPrefix={handleSelectPrefix}
              onSelectAlias={handleSelectAlias}
            />
          )}

          {isShortPrefixWithoutMatch && (
            <p className="search-hint">
              Keep typing (2+ characters) to see prefix matches and spelling suggestions, or browse the{" "}
              <Link to="/dictionary">Medical Dictionary</Link>.
            </p>
          )}

          {showEmptyState && (
            <div className="status-box empty-box">
              <Info size={18} aria-hidden="true" />
              <span>
                No matching medical terms or spelling corrections found for &ldquo;{trimmedQuery}&rdquo;. Check the spelling or browse the{" "}
                <Link to="/dictionary">Medical Dictionary</Link>.
              </span>
            </div>
          )}

          {isLoadingTerm && <Loading message="Loading medical definition..." />}

          {!isLoadingTerm && selectedTerm && (
            <MedicalTermCard
              termData={selectedTerm}
              queryContext={selectedContext.query}
              aliasMatched={selectedContext.alias}
            />
          )}
        </div>
      </div>

      <div className="how-it-works">
        <h2>How MedSearch Works</h2>
        <div className="steps-grid">
          <article className="step-card">
            <span className="step-number">1</span>
            <h3>Enter a Medical Term</h3>
            <p>
              Type a medical term or everyday alias—even if you are unsure of the exact spelling.
            </p>
          </article>
          <article className="step-card">
            <span className="step-number">2</span>
            <h3>Server-Side Spelling Analysis</h3>
            <p>
              Our Express backend compares your query against the SQLite medical dictionary using optimized Levenshtein DP.
            </p>
          </article>
          <article className="step-card">
            <span className="step-number">3</span>
            <h3>Verified Results &amp; Sources</h3>
            <p>
              Select the term you meant to inspect its verified definition, aliases, and medical authority source.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

export default Home;
