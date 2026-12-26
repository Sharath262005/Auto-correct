import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Clock, Info, Trash2 } from "lucide-react";
import Loading from "../components/Loading.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import {
  fetchHistory,
  clearHistory,
  isRequestCanceled,
  getErrorMessage
} from "../services/api.js";

function formatTimestamp(isoString) {
  if (!isoString) {
    return "";
  }
  const normalized = isoString.includes("T") ? isoString : `${isoString.replace(" ", "T")}Z`;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }
  return parsed.toLocaleString();
}

function History() {
  const navigate = useNavigate();
  const [historyItems, setHistoryItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isClearing, setIsClearing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let isCurrent = true;

    async function loadHistory() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const data = await fetchHistory({ limit: 50, signal: controller.signal });
        if (isCurrent) {
          setHistoryItems(Array.isArray(data.history) ? data.history : []);
        }
      } catch (error) {
        if (isCurrent && !isRequestCanceled(error)) {
          setErrorMessage(getErrorMessage(error));
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [retryCount]);

  const handleClearHistory = async () => {
    setIsClearing(true);
    setErrorMessage("");

    try {
      await clearHistory();
      setHistoryItems([]);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <section className="page-container history-page">
      <div className="section-header-bar">
        <div>
          <h1>Search History</h1>
          <p className="dictionary-subtitle">
            Review previously searched medical queries and selected terminology corrections.
          </p>
        </div>

        <button
          type="button"
          className="danger-outline-button"
          onClick={handleClearHistory}
          disabled={isLoading || isClearing || historyItems.length === 0}
        >
          <Trash2 size={16} aria-hidden="true" />
          <span>{isClearing ? "Clearing..." : "Clear History"}</span>
        </button>
      </div>

      {errorMessage && (
        <ErrorMessage
          message={errorMessage}
          onRetry={() => setRetryCount((c) => c + 1)}
        />
      )}

      {isLoading ? (
        <Loading message="Loading search history..." />
      ) : historyItems.length === 0 ? (
        <div className="status-box empty-box">
          <Info size={18} aria-hidden="true" />
          <span>
            No search history recorded yet. Try searching on the Home page or selecting a suggestion.
          </span>
        </div>
      ) : (
        <ul className="history-list">
          {historyItems.map((entry) => (
            <li key={entry.id} className="history-item-card">
              <button
                type="button"
                className="history-item-button"
                onClick={() => navigate(`/search?q=${encodeURIComponent(entry.query)}`)}
              >
                <div className="history-item-main">
                  <div className="history-query-row">
                    <span className="history-query">{entry.query}</span>
                    {entry.selectedTerm && (
                      <>
                        <ArrowRight size={15} className="history-arrow" aria-hidden="true" />
                        <span className="history-selected-term">{entry.selectedTerm}</span>
                      </>
                    )}
                    {entry.matchType && (
                      <span className="category-pill">{entry.matchType}</span>
                    )}
                  </div>
                  <span className="history-timestamp">
                    <Clock size={13} aria-hidden="true" />
                    {formatTimestamp(entry.createdAt)}
                  </span>
                </div>
                <span className="history-open-label">Search again</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default History;
