import { Search, X } from "lucide-react";

function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = "Search medical terms (e.g., diabetis, hypertension)..."
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    if (onSubmit) {
      onSubmit(value);
    }
  };

  return (
    <form className="search-form" onSubmit={handleSubmit} role="search">
      <div className="search-input-wrapper">
        <Search className="search-icon" size={18} aria-hidden="true" />
        <input
          type="text"
          className="search-input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-label="Medical terminology search"
          autoComplete="off"
        />
        {value && (
          <button
            type="button"
            className="clear-button"
            onClick={() => onChange("")}
            aria-label="Clear search query"
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      <button type="submit" className="search-button">
        Search
      </button>
    </form>
  );
}

export default SearchBar;
