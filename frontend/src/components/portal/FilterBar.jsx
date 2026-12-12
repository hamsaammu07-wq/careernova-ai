import { Search, RotateCcw } from 'lucide-react';

export default function FilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  onReset,
}) {
  return (
    <div className="filter-bar">
      <label className="filter-bar__search">
        <Search size={16} color="#64748b" aria-hidden="true" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
        />
      </label>

      {filters.map((filter) => (
        <select
          key={filter.name}
          className="filter-bar__select"
          value={filter.value}
          onChange={(e) => filter.onChange(e.target.value)}
          aria-label={filter.label}
        >
          {filter.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ))}

      {onReset && (
        <button type="button" className="btn btn--secondary btn--sm" onClick={onReset}>
          <RotateCcw size={14} aria-hidden="true" />
          <span>Reset</span>
        </button>
      )}
    </div>
  );
}
