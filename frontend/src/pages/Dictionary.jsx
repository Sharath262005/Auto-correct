import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { BookOpen, FileText, Info } from "lucide-react";
import CategoryFilter from "../components/CategoryFilter.jsx";
import MedicalTermCard from "../components/MedicalTermCard.jsx";
import MedicalDocumentCard from "../components/MedicalDocumentCard.jsx";
import Loading from "../components/Loading.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import {
  fetchCategories,
  fetchTerms,
  fetchDocuments,
  fetchTermById,
  isRequestCanceled,
  getErrorMessage
} from "../services/api.js";

function Dictionary() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") === "documents" ? "documents" : "terms";

  const [activeTab, setActiveTab] = useState(initialTab);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [terms, setTerms] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [selectedTerm, setSelectedTerm] = useState(null);

  const [isLoadingItems, setIsLoadingItems] = useState(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const detailAbortRef = useRef(null);
  const detailPanelRef = useRef(null);

  useEffect(() => {
    const paramTab = searchParams.get("tab") === "documents" ? "documents" : "terms";
    setActiveTab(paramTab);
  }, [searchParams]);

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

    async function loadDictionaryData() {
      setIsLoadingItems(true);
      setErrorMessage("");

      try {
        const [termsData, docsData] = await Promise.all([
          fetchTerms({ category: selectedCategory, signal: controller.signal }),
          fetchDocuments({ category: selectedCategory, signal: controller.signal })
        ]);
        if (!isCurrent) {
          return;
        }
        const loadedTerms = Array.isArray(termsData.terms) ? termsData.terms : [];
        const loadedDocs = Array.isArray(docsData.documents) ? docsData.documents : [];
        setTerms(loadedTerms);
        setDocuments(loadedDocs);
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
          setIsLoadingItems(false);
        }
      }
    }

    loadDictionaryData();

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

  const loadTermById = async (termId, fallbackData = null) => {
    detailAbortRef.current?.abort();
    const controller = new AbortController();
    detailAbortRef.current = controller;

    setIsLoadingDetail(true);
    setErrorMessage("");

    try {
      const details = await fetchTermById(termId, { signal: controller.signal });
      if (!controller.signal.aborted) {
        setSelectedTerm(details);
        requestAnimationFrame(() => {
          detailPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
      }
    } catch (error) {
      if (!isRequestCanceled(error)) {
        if (fallbackData) {
          setSelectedTerm(fallbackData);
        }
        setErrorMessage(getErrorMessage(error));
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoadingDetail(false);
      }
    }
  };

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    setSearchParams(tab === "documents" ? { tab: "documents" } : {});
  };

  const totalTermsCount = categories.reduce((sum, item) => sum + item.termCount, 0);

  return (
    <section className="page-container dictionary-page">
      <div className="dictionary-header">
        <div>
          <h1>Medical Dictionary &amp; Reference Library</h1>
          <p className="dictionary-subtitle">
            Browse verified medical terminology and clinical NIH/WHO reference documents stored in SQLite.
          </p>
        </div>

        <div className="view-tabs" role="tablist" aria-label="Dictionary view">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "terms"}
            className={`tab-button ${activeTab === "terms" ? "active" : ""}`}
            onClick={() => handleSelectTab("terms")}
          >
            <BookOpen size={16} aria-hidden="true" />
            <span>Medical Terms ({terms.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "documents"}
            className={`tab-button ${activeTab === "documents" ? "active" : ""}`}
            onClick={() => handleSelectTab("documents")}
          >
            <FileText size={16} aria-hidden="true" />
            <span>Medical Documents ({documents.length})</span>
          </button>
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

      {isLoadingItems ? (
        <Loading message="Loading medical knowledge base..." />
      ) : activeTab === "terms" ? (
        terms.length === 0 ? (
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
                  onClick={() => loadTermById(item.id, item)}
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
        )
      ) : documents.length === 0 ? (
        <div className="status-box empty-box">
          <Info size={18} aria-hidden="true" />
          <span>No reference documents found in this category yet. Switch to Medical Terms or choose All categories.</span>
        </div>
      ) : (
        <div className="documents-grid">
          {documents.map((doc) => (
            <MedicalDocumentCard
              key={doc.id}
              documentData={doc}
              onSelectRelatedTerm={(selectedDoc) => {
                if (selectedDoc.termId) {
                  loadTermById(selectedDoc.termId);
                }
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default Dictionary;
