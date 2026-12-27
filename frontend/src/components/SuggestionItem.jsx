
import { ArrowRight } from "lucide-react";

function SuggestionItem({
  suggestion,
  isSelected,
  onSelect,
  badgeVariant = "distance",
  query = ""
}) {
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
      badgeText =
        suggestion.distance === 1
          ? "Alias · 1 edit"
          : `Alias · ${suggestion.distance} edits`;
      badgeClass = "distance-fuzzy";
    } else {
      badgeText = "Alias match";
      badgeClass = "distance-alias";
    }
  }

  // Highlight matching text in the medical term.
  const term = suggestion.term || "";
  const searchText = query.trim();
  const matchIndex = searchText
    ? term.toLowerCase().indexOf(searchText.toLowerCase())
    : -1;

  const renderTerm = () => {
    if (matchIndex === -1) return term;

    const matchedText = term.slice(
      matchIndex,
      matchIndex + searchText.length
    );

    return (
      <>
        {term.slice(0, matchIndex)}
        <mark className="suggestion-highlight">
          {matchedText}
        </mark>
        {term.slice(matchIndex + searchText.length)}
      </>
    );
  };

  return (
    <li className="suggestion-list-item">
      <button
        type="button"
        className={`suggestion-button ${isSelected ? "selected" : ""}`}
        onClick={() => onSelect(suggestion)}
      >
        <div className="suggestion-content">
          <div className="suggestion-main">
            {badgeVariant === "alias" && suggestion.alias ? (
              <>
                <span className="suggestion-alias-label">
                  {suggestion.alias}
                </span>
                <ArrowRight
                  size={14}
                  className="suggestion-arrow"
                  aria-hidden="true"
                />
                <span className="suggestion-term">{renderTerm()}</span>
              </>
            ) : (
              <span className="suggestion-term">{renderTerm()}</span>
            )}

            {suggestion.category && (
              <span className="category-pill">
                {suggestion.category}
              </span>
            )}
          </div>

          {suggestion.definition && (
            <p className="suggestion-definition">
              {suggestion.definition}
            </p>
          )}
        </div>

        <span className={`distance-badge ${badgeClass}`}>
          {badgeText}
        </span>
      </button>
    </li>
  );
}

export default SuggestionItem;
