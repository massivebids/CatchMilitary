
import { Search, X } from 'lucide-react';
import { useState } from 'react';
import type { RefObject } from 'react';
import type { CountrySummary } from '../../types';

interface CountrySearchProps {
  query: string;
  onQueryChange: (value: string) => void;
  results: CountrySummary[];
  loading: boolean;
  selectedCountryId: string;
  onSelectCountry: (countryId: string) => void;
  inputRef: RefObject<HTMLInputElement>;
}

export function CountrySearch({
  query,
  onQueryChange,
  results,
  loading,
  selectedCountryId,
  onSelectCountry,
  inputRef,
}: CountrySearchProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex flex-col gap-space-xs relative">
      <div className="flex items-center justify-between">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">
          GEO INTEL FILTER
        </span>
        <span className="font-label-sm text-label-sm text-secondary uppercase">
          {loading ? 'SYNCING...' : 'LIVE REFRESH'}
        </span>
      </div>

      <div className="relative flex items-center bg-tactical-rail border border-tactical-border focus-within:border-primary-container transition-colors">
        <Search className="w-4 h-4 text-outline ml-space-sm shrink-0" aria-hidden="true" />

        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onBlur={() => window.setTimeout(() => setIsOpen(false), 160)}
          onChange={(e) => {
            onQueryChange(e.target.value);
            setIsOpen(true);
          }}
          placeholder="Search sovereign nation, strait, theatre..."
          aria-label="Search sovereign nation, strait, or theatre"
          className="w-full bg-transparent px-space-sm py-2 font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none"
        />

        {query.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              onQueryChange('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search query"
            className="p-1.5 text-outline hover:text-on-surface"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {isOpen && (query.trim().length > 0 || results.length > 0) ? (
        <div
          role="listbox"
          aria-label="Matching countries and theatres"
          className="absolute top-full left-0 right-0 z-30 mt-0.5 max-h-56 overflow-y-auto tactical-scroll bg-tactical-elevated border border-primary-container/40"
        >
          {results.length === 0 ? (
            <div className="px-space-sm py-space-sm font-body-sm text-body-sm text-outline">
              No matching nation, strait, or theatre found.
            </div>
          ) : (
            results.map((country) => {
              const isSelected = country.id === selectedCountryId;

              return (
                <button
                  key={country.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onSelectCountry(country.id);
                    onQueryChange(country.name);
                    setIsOpen(false);
                  }}
                  className={`w-full px-space-sm py-1.5 text-left flex items-center justify-between gap-space-xs border-b border-tactical-border/60 last:border-b-0 transition-colors ${
                    isSelected
                      ? 'bg-surface-container-high border-l-2 border-l-primary-container text-primary'
                      : 'hover:bg-surface-container text-on-surface'
                  }`}
                >
                  <span className="font-body-sm text-body-sm truncate">
                    {country.name}
                  </span>
                  <span className="font-label-sm text-[10px] text-outline uppercase shrink-0">
                    {country.code}
                  </span>
                </button>
              );
            })
          )}
        </div>
      ) : null}
    </div>
  );
}