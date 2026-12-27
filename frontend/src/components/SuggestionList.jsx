import { CheckCircle2 } from "lucide-react";
import SuggestionItem from "./SuggestionItem.jsx";

function SuggestionList({
  query,
  suggestions = [],
  prefixMatches = [],
  aliasSuggestions = [],
  aliasMatch,
  selectedId,
  onSelectSuggestion,
  onSelectPrefix,
  onSelectAliasSuggestion,
  onSelectAlias
}) {
  if (aliasMatch) {
    return (
      <div className="suggestions-panel">
        <div className="suggestions-header">
          <span>Alias resolution for &ldquo;{query}&rdquo;</span>
        </div>
        <button
          type="button"
          className={`alias-banner-button ${selectedId === aliasMatch.term_id ? "selected" : ""}`}
          onClick={() => onSelectAlias(aliasMatch)}
        >
          <div className="alias-banner-left">
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>
              <strong>{aliasMatch.alias}</strong> resolves to{" "}
              <strong>{aliasMatch.term}</strong>
            </span>
          </div>
          {aliasMatch.category && (
            <span className="category-pill">{aliasMatch.category}</span>
          )}
        </button>
      </div>
    );
  }

  const hasSpelling = suggestions.length > 0;
  const hasPrefix = prefixMatches.length > 0;
  const hasAliasSuggestions = aliasSuggestions.length > 0;

  if (!hasSpelling && !hasPrefix && !hasAliasSuggestions) {
    return null;
  }

  return (
    <div className="suggestions-stack">
      {hasSpelling && (
        <div className="suggestions-panel">
          <div className="suggestions-header">
            <span>Did you mean? (Spelling corrections)</span>
            <span className="suggestions-count">
              {suggestions.length} {suggestions.length === 1 ? "suggestion" : "suggestions"}
            </span>
          </div>
          <ul className="suggestions-list">
            {suggestions.map((item) => (
              <SuggestionItem
                key={item.id ?? item.term}
                suggestion={item}
                badgeVariant="distance"
                isSelected={selectedId !== null && item.id === selectedId}
                onSelect={onSelectSuggestion}
              />
            ))}
          </ul>
        </div>
      )}

      {hasPrefix && (
        <div className="suggestions-panel">
          <div className="suggestions-header">
            <span>Terms starting with &ldquo;{query}&rdquo;</span>
            <span className="suggestions-count">
              {prefixMatches.length} {prefixMatches.length === 1 ? "match" : "matches"}
            </span>
          </div>
          <ul className="suggestions-list">
            {prefixMatches.map((item) => (
              <SuggestionItem
                key={`prefix-${item.id ?? item.term}`}
                suggestion={item}
                badgeVariant="prefix"
                isSelected={selectedId !== null && item.id === selectedId}
                onSelect={onSelectPrefix ?? onSelectSuggestion}
              />
            ))}
          </ul>
        </div>
      )}

      {hasAliasSuggestions && (
        <div className="suggestions-panel">
          <div className="suggestions-header">
            <span>Matching aliases &amp; phrases for &ldquo;{query}&rdquo;</span>
            <span className="suggestions-count">
              {aliasSuggestions.length} {aliasSuggestions.length === 1 ? "match" : "matches"}
            </span>
          </div>
          <ul className="suggestions-list">
            {aliasSuggestions.map((item) => (
              <SuggestionItem
                key={`alias-${item.term_id ?? item.term}-${item.alias}`}
                suggestion={item}
                badgeVariant="alias"
                isSelected={selectedId !== null && (item.term_id ?? item.id) === selectedId}
                onSelect={onSelectAliasSuggestion ?? onSelectSuggestion}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default SuggestionList;
