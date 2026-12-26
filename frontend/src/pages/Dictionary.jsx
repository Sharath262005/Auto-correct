import { useEffect, useRef, useState } from "react";
import { BookOpen, Info } from "lucide-react";
import CategoryFilter from "../components/CategoryFilter.jsx";
import MedicalTermCard from "../components/MedicalTermCard.jsx";
import Loading from "../components/Loading.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import {
  fetchCategories,
  fetchTerms,
  fetchTermById,
  isRequestCanceled,
  getErrorMessage
} from "../services/api.js";

function Dictionary() {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [terms, setTerms] = useState([]);
  const [selectedTerm, setSelectedTerm] = useState(null);

  const [isLoadingTerms, setIsLoadingTerms] = useState(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const detailAbortRef = useRef(null);
  const detailPanelRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    let isCurrent = true;

    async function loadCategories() {
      try {
        const data = await fetchCategories({ signal: controller.signal });
        if (isCurrent) {
          setCategories(Array.isArray(data.categories) ? data.categories : []);
        }
      } catch (error) {
        if (isCurrent && !isRequestCanceled(error)) {
          setErrorMessage(getErrorMessage(error));
        }
      }
    }

    loadCategories();

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [retryCount]);

  useEffect(() => {
    const controller = new AbortController();
    let isCurrent = true;

    async function loadTerms() {
      setIsLoadingTerms(true);
      setErrorMessage("");

      try {
        const data = await fetchTerms({
          category: selectedCategory,
          signal: controller.signal
        });
        if (!isCurrent) {
          return;
        }
        const loadedTerms = Array.isArray(data.terms) ? data.terms : [];
        setTerms(loadedTerms);
        setSelectedTerm((prev) => {
          if (prev && loadedTerms.some((t) => t.id === prev.id)) {
            return prev;
          }
          return null;
        });
      } catch (error) {
        if (!isCurrent || isRequestCanceled(error)) {
          return;
        }
        setErrorMessage(getErrorMessage(error));
      } finally {
        if (isCurrent) {
          setIsLoadingTerms(false);
        }
      }
    }

    loadTerms();

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [selectedCategory, retryCount]);

  useEffect(() => {
    return () => {
      detailAbortRef.current?.abort();
    };
  }, []);

  const handleSelectTerm = async (termItem) => {
    detailAbortRef.current?.abort();
    const controller = new AbortController();
    detailAbortRef.current = controller;

    setIsLoadingDetail(true);
    setErrorMessage("");

    try {
      const details = await fetchTermById(termItem.id, { signal: controller.signal });
      if (!controller.signal.aborted) {
        setSelectedTerm(details);
        requestAnimationFrame(() => {
          detailPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
      }
    } catch (error) {
      if (!isRequestCanceled(error)) {
        setSelectedTerm(termItem);
        setErrorMessage(getErrorMessage(error));
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoadingDetail(false);
      }
    }
  };

  const totalTermsCount = categories.reduce((sum, item) => sum + item.termCount, 0);

  return (
    <section className="page-container dictionary-page">
      <div className="dictionary-header">
        <div>
          <h1>Medical Dictionary</h1>
          <p className="dictionary-subtitle">
            Browse verified medical terminology stored in SQLite, filter by specialty, and inspect full definitions and sources.
          </p>
        </div>
      </div>

      <CategoryFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        totalCount={totalTermsCount > 0 ? totalTermsCount : undefined}
      />

      {errorMessage && (
        <ErrorMessage
          message={errorMessage}
          onRetry={() => setRetryCount((c) => c + 1)}
        />
      )}

      {isLoadingDetail && <Loading message="Loading term details..." />}

      {!isLoadingDetail && selectedTerm && (
        <div ref={detailPanelRef} className="dictionary-detail-panel">
          <MedicalTermCard termData={selectedTerm} />
        </div>
      )}

      {isLoadingTerms ? (
        <Loading message="Loading medical terms..." />
      ) : terms.length === 0 ? (
        <div className="status-box empty-box">
          <Info size={18} aria-hidden="true" />
          <span>No medical terms found in this category.</span>
        </div>
      ) : (
        <div className="dictionary-grid">
          {terms.map((item) => {
            const isSelected = selectedTerm?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`dictionary-card ${isSelected ? "selected" : ""}`}
                onClick={() => handleSelectTerm(item)}
              >
                <div className="dictionary-card-top">
                  <span className="dictionary-term">
                    <BookOpen size={16} aria-hidden="true" />
                    {item.term}
                  </span>
                  <span className="category-pill">{item.category}</span>
                </div>
                <p className="dictionary-definition">{item.definition}</p>
                <span className="dictionary-source">Source: {item.source_name}</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default Dictionary;
