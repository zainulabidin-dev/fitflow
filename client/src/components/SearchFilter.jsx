import { CATEGORIES } from "../lib/habits.js";

export default function SearchFilter({ search, setSearch, category, setCategory, sort, setSort, incompleteOnly = false, setIncompleteOnly = () => {}, incompleteCount = 0 }) {
  return (
    <div className="filter-bar" role="search">
      <label className="field field--grow">
        <span>Search habits</span>
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Try “run” or “stretch”" aria-label="Search habits by name" />
      </label>
      <label className="field">
        <span>Category</span>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <button
        type="button"
        className={`filter-toggle ${incompleteOnly ? "active" : ""}`}
        onClick={() => setIncompleteOnly((value) => !value)}
        aria-pressed={incompleteOnly}
      >
        {incompleteOnly ? "Showing outstanding" : "Not checked today"}
        <span>{incompleteCount}</span>
      </button>
      <label className="field">
        <span>Sort</span>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort habits">
          <option value="created">Oldest first</option>
          <option value="streak">Longest streak</option>
          <option value="name">Name A–Z</option>
          <option value="unchecked">Not checked today</option>
        </select>
      </label>
    </div>
  );
}
