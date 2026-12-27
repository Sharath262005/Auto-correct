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
  const [autoCorrected, setAutoCorrected] = useState(null);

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
      setAutoCorrected(null);
      setErrorMessage("");
      return undefined;
    }

    const controller = new AbortController();
    let isCurrent = true;

    async function runSearch() {
      setIsLoading(true);
      setErrorMessage("");
      setSelectedTerm(null);
      setAutoCorrected(null);

      try {
        const data = await searchMedicalTerm(urlQuery, { signal: controller.signal });
        if (!isCurrent) {
          return;
        }

        setSearchData(data);

        if (data.matchType === "exact" && data.result) {
          setInputValue(data.result.term);
          setSelectedTerm(data.result);
          setSelectedContext({ query: urlQuery, alias: null });
          saveHistoryEntry({
            query: urlQuery,
            selectedTerm: data.result.term,
            selectedTermId: data.result.id,
            matchType: "exact"
          }).catch(() => {});
          return;
        }

        if (data.matchType === "alias" && data.result) {
          setInputValue(data.result.term);
          setSelectedTerm(data.result);
          setSelectedContext({ query: urlQuery, alias: data.aliasMatched });
          saveHistoryEntry({
            query: urlQuery,
            selectedTerm: data.result.term,
            selectedTermId: data.result.id,
            matchType: "alias"
          }).catch(() => {});
          return;
        }

        // Auto-select and fill the search bar with the top suggestion for fuzzy/prefix/alias candidates.
        let topCandidate = null;
        let topMatchType = data.matchType;
        let topAlias = null;

        if (data.matchType === "fuzzy" && data.suggestions?.length > 0) {
          topCandidate = data.suggestions[0];
          topMatchType = "suggestion";
        } else if (data.matchType === "prefix" && data.prefixMatches?.length > 0) {
          topCandidate = data.prefixMatches[0];
          topMatchType = "prefix";
        } else if (data.matchType === "alias_suggestion" && data.aliasSuggestions?.length > 0) {
          topCandidate = data.aliasSuggestions[0];
          topMatchType = "alias";
          topAlias = topCandidate.alias;
        }

        if (topCandidate) {
          const targetId = topCandidate.term_id ?? topCandidate.id;
          setInputValue(topCandidate.term);
          setAutoCorrected({
            original: urlQuery,
            corrected: topCandidate.term,
            distance: topCandidate.distance ?? null,
            alias: topAlias
          });

          const details = targetId
            ? await fetchTermById(targetId, { signal: controller.signal })
            : topCandidate;

          if (!isCurrent) {
            return;
          }

          setSelectedTerm(details);
          setSelectedContext({ query: urlQuery, alias: topAlias });
          saveHistoryEntry({
            query: urlQuery,
            selectedTerm: details.term,
            selectedTermId: details.id ?? null,
            matchType: topMatchType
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

  const handleSelectSuggestion = async (suggestion, matchType = "suggestion", aliasLabel = null) => {
    const targetId = suggestion.term_id ?? suggestion.id;
    setInputValue(suggestion.term);
    setAutoCorrected({
      original: urlQuery,
      corrected: suggestion.term,
      distance: suggestion.distance ?? null,
      alias: aliasLabel
    });

    if (!targetId) {
      setSelectedTerm(suggestion);
      setSelectedContext({ query: urlQuery, alias: aliasLabel });
      return;
    }

    termAbortRef.current?.abort();
    const controller = new AbortController();
    termAbortRef.current = controller;

    setIsLoadingTerm(true);
    setErrorMessage("");

    try {
      const details = await fetchTermById(targetId, { signal: controller.signal });
      if (controller.signal.aborted) {
        return;
      }
      setSelectedTerm(details);
      setSelectedContext({ query: urlQuery, alias: aliasLabel });
      saveHistoryEntry({
        query: urlQuery,
        selectedTerm: details.term,
        selectedTermId: details.id,
        matchType: aliasLabel ? "alias" : matchType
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
  const aliasSuggestions = searchData?.aliasSuggestions ?? [];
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
            {autoCorrected && (
              <>
                {" "}
                · Auto-corrected to: <code>{autoCorrected.corrected}</code>
                {typeof autoCorrected.distance === "number" && (
                  <>
                    {" "}
                    ({autoCorrected.distance} {autoCorrected.distance === 1 ? "edit" : "edits"})
                  </>
                )}
              </>
            )}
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
          {(aliasBanner || suggestions.length > 0 || prefixMatches.length > 0 || aliasSuggestions.length > 0) && (
            <SuggestionList
              query={urlQuery}
              suggestions={suggestions}
              prefixMatches={prefixMatches}
              aliasSuggestions={aliasSuggestions}
              aliasMatch={aliasBanner}
              selectedId={selectedTerm?.id ?? null}
              onSelectSuggestion={(item) => handleSelectSuggestion(item, "suggestion")}
              onSelectPrefix={(item) => handleSelectSuggestion(item, "prefix")}
              onSelectAliasSuggestion={(item) => handleSelectSuggestion(item, "alias", item.alias)}
              onSelectAlias={() => {
                if (searchData.result) {
                  setInputValue(searchData.result.term);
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
