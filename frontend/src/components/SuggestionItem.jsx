import { ArrowRight } from "lucide-react";

function SuggestionItem({ suggestion, isSelected, onSelect, badgeVariant = "distance" }) {
  let badgeText = "Prefix match";
  let badgeClass = "distance-prefix";

  if (badgeVariant === "distance") {
    if (suggestion.distance === 0) {
      badgeText = "Exact match";
      badgeClass = "distance-exact";
    } else if (suggestion.distance === 1) {
      badgeText = "1 edit";
      badgeClass = "distance-fuzzy";
    } else {
      badgeText = `${suggestion.distance} edits`;
      badgeClass = "distance-fuzzy";
    }
  } else if (badgeVariant === "alias") {
    if (typeof suggestion.distance === "number") {
      badgeText = suggestion.distance === 1 ? "Alias · 1 edit" : `Alias · ${suggestion.distance} edits`;
      badgeClass = "distance-fuzzy";
    } else {
      badgeText = "Alias match";
      badgeClass = "distance-alias";
    }
  }

  return (
    <li className="suggestion-list-item">
      <button
        type="button"
        className={`suggestion-button ${isSelected ? "selected" : ""}`}
        onClick={() => onSelect(suggestion)}
      >
        <div className="suggestion-main">
          {badgeVariant === "alias" && suggestion.alias ? (
            <>
              <span className="suggestion-alias-label">{suggestion.alias}</span>
              <ArrowRight size={14} className="suggestion-arrow" aria-hidden="true" />
              <span className="suggestion-term">{suggestion.term}</span>
            </>
          ) : (
            <span className="suggestion-term">{suggestion.term}</span>
          )}
          {suggestion.category && (
            <span className="category-pill">{suggestion.category}</span>
          )}
        </div>
        <span className={`distance-badge ${badgeClass}`}>{badgeText}</span>
      </button>
    </li>
  );
}

export default SuggestionItem;
