function CategoryFilter({ categories, selectedCategory, onSelectCategory, totalCount }) {
  return (
    <div className="category-filter" role="group" aria-label="Filter medical terms by category">
      <button
        type="button"
        className={`filter-chip ${selectedCategory === "All" ? "active" : ""}`}
        aria-pressed={selectedCategory === "All"}
        onClick={() => onSelectCategory("All")}
      >
        <span>All</span>
        {typeof totalCount === "number" && <span className="filter-count">{totalCount}</span>}
      </button>

      {categories.map((item) => {
        const isActive = selectedCategory === item.category;
        return (
          <button
            key={item.category}
            type="button"
            className={`filter-chip ${isActive ? "active" : ""}`}
            aria-pressed={isActive}
            onClick={() => onSelectCategory(item.category)}
          >
            <span>{item.category}</span>
            <span className="filter-count">{item.termCount}</span>
          </button>
        );
      })}
    </div>
  );
}

export default CategoryFilter;
