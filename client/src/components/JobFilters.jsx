import { useMemo, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { filterFields, getJobFilterOptions } from "../utils/jobFilters.js";
import "../styles/job-filters.css";

export default function JobFilters({
  jobs,
  filters,
  onToggle,
  onClear,
  salaryMin,
  onSalaryChange,
}) {
  const [expanded, setExpanded] = useState("workplace");
  const options = useMemo(() => getJobFilterOptions(jobs), [jobs]);
  const selectedCount =
    Object.values(filters).reduce(
      (total, selected) => total + selected.length,
      0,
    ) + (salaryMin ? 1 : 0);

  return (
    <aside className="job-filters" aria-label="Filter job listings">
      <header className="job-filters-header">
        <div>
          <b>Filters</b>
          <small>{selectedCount} filters selected</small>
        </div>
        <button type="button" onClick={onClear}>
          Clear all filters
        </button>
      </header>
      {filterFields.map(({ key, label }) => (
        <section className="job-filter-group" key={key}>
          <button
            type="button"
            className="job-filter-heading"
            aria-expanded={expanded === key}
            onClick={() =>
              setExpanded((current) => (current === key ? "" : key))
            }
          >
            <span>
              {label}
              {key === "workplace" && <i>New</i>}
              {!!filters[key].length && <em>{filters[key].length}</em>}
            </span>
            <ChevronDown size={17} />
          </button>
          {expanded === key && (
            <div className="job-filter-options">
              {options[key].length ? (
                options[key].map(({ value, label: optionLabel, count }) => (
                  <label className="job-filter-option" key={value}>
                    <input
                      type="checkbox"
                      checked={filters[key].includes(value)}
                      onChange={() => onToggle(key, value)}
                    />
                    <span>{optionLabel}</span>
                    <small>({count})</small>
                  </label>
                ))
              ) : (
                <p className="job-filter-empty">No areas listed yet.</p>
              )}
            </div>
          )}
        </section>
      ))}
      <section className="job-filter-group salary-filter-group">
        <label
          className="salary-filter-heading"
          htmlFor="filter-minimum-salary"
        >
          Minimum salary
        </label>
        <select
          id="filter-minimum-salary"
          value={salaryMin}
          onChange={(event) => onSalaryChange(event.target.value)}
        >
          <option value="">Any salary</option>
          {[7000, 10000, 15000, 20000, 30000, 50000].map((amount) => (
            <option key={amount} value={amount}>
              EGP {amount.toLocaleString()}+
            </option>
          ))}
        </select>
      </section>
      {selectedCount > 0 && (
        <button type="button" className="job-filter-clear" onClick={onClear}>
          <X size={14} /> Clear selected filters
        </button>
      )}
    </aside>
  );
}
