import { useEffect, useRef, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { ArrowLeft, Info } from "lucide-react";
import SearchBar from "../components/SearchBar.jsx";
import SuggestionList from "../components/SuggestionList.jsx";
import MedicalTermCard from "../components/MedicalTermCard.jsx";
import Loading from "../components/Loading.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import {
  searchMedicalTerm,
  fetchTermById,
  saveHistoryEntry,
  isRequestCanceled,
  getErrorMessage
} from "../services/api.js";

function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = (searchParams.get("q") || "").trim();

  const [inputValue, setInputValue] = useState(urlQuery);
  const [searchData, setSearchData] = useState(null);
  const [selectedTerm, setSelectedTerm] = useState(null);
  const [selectedContext, setSelectedContext] = useState({ query: "", alias: null });

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingTerm, setIsLoadingTerm] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCounter, setRetryCounter] = useState(0);

  const termAbortRef = useRef(null);

  useEffect(() => {
    setInputValue(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (!urlQuery) {
      setSearchData(null);
      setSelectedTerm(null);
      setErrorMessage("");
      return undefined;
    }

    const controller = new AbortController();
    let isCurrent = true;

    async function runSearch() {
      setIsLoading(true);
      setErrorMessage("");
      setSelectedTerm(null);

      try {
        const data = await searchMedicalTerm(urlQuery, { signal: controller.signal });
        if (!isCurrent) {
          return;
        }

        setSearchData(data);

        if (data.matchType === "exact" && data.result) {
          setSelectedTerm(data.result);
          setSelectedContext({ query: urlQuery, alias: null });
          saveHistoryEntry({
            query: urlQuery,
            selectedTerm: data.result.term,
            selectedTermId: data.result.id,
            matchType: "exact"
          }).catch(() => {});
        } else if (data.matchType === "alias" && data.result) {
          setSelectedTerm(data.result);
          setSelectedContext({ query: urlQuery, alias: data.aliasMatched });
          saveHistoryEntry({
            query: urlQuery,
            selectedTerm: data.result.term,
            selectedTermId: data.result.id,
            matchType: "alias"
          }).catch(() => {});
        } else {
          saveHistoryEntry({
            query: urlQuery,
            selectedTerm: null,
            selectedTermId: null,
            matchType: data.matchType
          }).catch(() => {});
        }
      } catch (error) {
        if (!isCurrent || isRequestCanceled(error)) {
          return;
        }
        setSearchData(null);
        setErrorMessage(getErrorMessage(error));
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    }

    runSearch();

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [urlQuery, retryCounter]);

  useEffect(() => {
    return () => {
      termAbortRef.current?.abort();
    };
  }, []);

  const handleSubmit = (nextText) => {
    const clean = nextText.trim();
    if (!clean) {
      setErrorMessage("Please enter a medical term or alias to search.");
      return;
    }
    setSearchParams({ q: clean });
  };

  const handleSelectSuggestion = async (suggestion, matchType = "suggestion") => {
    if (!suggestion.id) {
      setSelectedTerm(suggestion);
      setSelectedContext({ query: urlQuery, alias: null });
      return;
    }

    termAbortRef.current?.abort();
    const controller = new AbortController();
    termAbortRef.current = controller;

    setIsLoadingTerm(true);
    setErrorMessage("");

    try {
      const details = await fetchTermById(suggestion.id, { signal: controller.signal });
      if (controller.signal.aborted) {
        return;
      }
      setSelectedTerm(details);
      setSelectedContext({ query: urlQuery, alias: null });
      saveHistoryEntry({
        query: urlQuery,
        selectedTerm: details.term,
        selectedTermId: details.id,
        matchType
      }).catch(() => {});
    } catch (error) {
      if (!isRequestCanceled(error)) {
        setErrorMessage(getErrorMessage(error));
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoadingTerm(false);
      }
    }
  };

  const suggestions = searchData?.suggestions ?? [];
  const prefixMatches = searchData?.prefixMatches ?? [];
  const aliasBanner =
    searchData?.matchType === "alias" && searchData?.result
      ? {
          alias: searchData.aliasMatched,
          term: searchData.result.term,
          term_id: searchData.result.id,
          category: searchData.result.category
        }
      : null;

  return (
    <section className="page-container results-page">
      <div className="page-header-row">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
        <h1>Search Results</h1>
      </div>

      <div className="panel-card">
        <SearchBar
          value={inputValue}
          onChange={setInputValue}
          onSubmit={handleSubmit}
        />
        {urlQuery && (
          <p className="query-summary">
            Original query: <code>{urlQuery}</code>
          </p>
        )}
      </div>

      {!urlQuery && (
        <div className="status-box empty-box">
          <Info size={18} aria-hidden="true" />
          <span>Enter a medical term or alias above to view suggestions and definitions.</span>
        </div>
      )}

      {errorMessage && (
        <ErrorMessage
          message={errorMessage}
          onRetry={urlQuery ? () => setRetryCounter((c) => c + 1) : undefined}
        />
      )}

      {isLoading && <Loading message="Searching medical terminology..." />}

      {!isLoading && searchData && (
        <div className="results-stack">
          {(aliasBanner || suggestions.length > 0 || prefixMatches.length > 0) && (
            <SuggestionList
              query={urlQuery}
              suggestions={suggestions}
              prefixMatches={prefixMatches}
              aliasMatch={aliasBanner}
              selectedId={selectedTerm?.id ?? null}
              onSelectSuggestion={(item) => handleSelectSuggestion(item, "suggestion")}
              onSelectPrefix={(item) => handleSelectSuggestion(item, "prefix")}
              onSelectAlias={() => {
                if (searchData.result) {
                  setSelectedTerm(searchData.result);
                  setSelectedContext({ query: urlQuery, alias: searchData.aliasMatched });
                }
              }}
            />
          )}

          {searchData.matchType === "none" && (
            <div className="status-box empty-box">
              <Info size={18} aria-hidden="true" />
              <span>
                No matching medical terms were found for &ldquo;{urlQuery}&rdquo;. Try browsing the{" "}
                <Link to="/dictionary">Medical Dictionary</Link> or checking the spelling.
              </span>
            </div>
          )}

          {isLoadingTerm && <Loading message="Loading term definition..." />}

          {!isLoadingTerm && selectedTerm && (
            <MedicalTermCard
              termData={selectedTerm}
              queryContext={selectedContext.query}
              aliasMatched={selectedContext.alias}
            />
          )}
        </div>
      )}
    </section>
  );
}

export default SearchResults;
