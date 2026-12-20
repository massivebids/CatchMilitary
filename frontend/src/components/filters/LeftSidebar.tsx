
import type { RefObject } from 'react';
import type {
  ChokepointItem,
  CountrySummary,
  SectorId,
  TelemetryOverview,
  TemporalWindowId,
} from '../../types';
import { CountrySearch } from './CountrySearch';
import { SectorFilter } from './SectorFilter';
import { TemporalFilter } from './TemporalFilter';
import { TheatreCommands } from './TheatreCommands';

interface LeftSidebarProps {
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  searchResults: CountrySummary[];
  searchLoading: boolean;
  searchInputRef: RefObject<HTMLInputElement>;
  selectedCountryId: string;
  onSelectCountry: (countryId: string) => void;
  activeWindow: TemporalWindowId;
  onSelectWindow: (windowId: TemporalWindowId) => void;
  customStartDate: string;
  customEndDate: string;
  onCustomDateChange: (field: 'start' | 'end', value: string) => void;
  activeSector: SectorId;
  onSelectSector: (sector: SectorId) => void;
  chokepoints: ChokepointItem[];
  activeChokepointId: string | null;
  onSelectChokepoint: (chokepoint: ChokepointItem) => void;
  telemetry: TelemetryOverview | null;
}

export function LeftSidebar({
  searchQuery,
  onSearchQueryChange,
  searchResults,
  searchLoading,
  searchInputRef,
  selectedCountryId,
  onSelectCountry,
  activeWindow,
  onSelectWindow,
  customStartDate,
  customEndDate,
  onCustomDateChange,
  activeSector,
  onSelectSector,
  chokepoints,
  activeChokepointId,
  onSelectChokepoint,
  telemetry,
}: LeftSidebarProps) {
  const sarUptime = telemetry?.sarRadarUptime ?? '99.4% UPTIME';
  const sarPercent = telemetry?.sarRadarPercent ?? 94;
  const sarNote =
    telemetry?.sarRadarNote ??
    'Sentinel-2 & RISAT-2BR1 imagery passes validated within 18m.';

  return (
    <aside
      className="xl:col-span-3 bg-surface-container-lowest border-b xl:border-b-0 xl:border-r border-tactical-border p-space-md flex flex-col justify-between gap-space-md overflow-y-auto tactical-scroll xl:max-h-[820px]"
      aria-label="Geospatial Intelligence Filters"
    >
      <div className="flex flex-col gap-space-md">
        <CountrySearch
          query={searchQuery}
          onQueryChange={onSearchQueryChange}
          results={searchResults}
          loading={searchLoading}
          selectedCountryId={selectedCountryId}
          onSelectCountry={onSelectCountry}
          inputRef={searchInputRef}
        />

        <TemporalFilter
          activeWindow={activeWindow}
          onSelectWindow={onSelectWindow}
          customStartDate={customStartDate}
          customEndDate={customEndDate}
          onCustomDateChange={onCustomDateChange}
          telemetry={telemetry}
        />

        <SectorFilter
          activeSector={activeSector}
          onSelectSector={onSelectSector}
          telemetry={telemetry}
        />

        <TheatreCommands
          selectedCountryId={selectedCountryId}
          onSelectCountry={onSelectCountry}
        />

        {/* Priority Maritime Chokepoints */}
        <div className="flex flex-col gap-space-xs">
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">
            PRIORITY MARITIME CHOKEPOINTS
          </span>

          <div className="flex flex-wrap gap-1">
            {chokepoints.map((cp) => {
              const isSelected =
                activeChokepointId === cp.id ||
                (selectedCountryId === cp.countryId &&
                  cp.id === 'cp-ior');

              return (
                <button
                  key={cp.id}
                  type="button"
                  onClick={() => onSelectChokepoint(cp)}
                  className={`px-space-xs py-1 bg-surface-container hover:bg-surface-container-high transition-colors font-label-sm text-label-sm border ${
                    isSelected
                      ? 'text-secondary border-tactical-olive/60'
                      : 'text-on-surface-variant hover:text-primary border-tactical-border/60'
                  }`}
                >
                  {cp.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* SAR Radar Mesh Sensor Status */}
      <div className="pt-space-sm bg-surface-container-low border border-tactical-border p-space-sm flex flex-col gap-space-xs">
        <div className="flex items-center justify-between font-label-sm text-label-sm">
          <span className="text-outline uppercase">SAR RADAR MESH</span>
          <span className="text-secondary font-semibold tabular-nums-strict">
            {sarUptime}
          </span>
        </div>

        <div className="w-full bg-surface-container-highest h-1 overflow-hidden">
          <div
            className="bg-secondary h-full"
            style={{ width: `${sarPercent}%` }}
          />
        </div>

        <span className="font-label-sm text-[10px] text-outline">
          {sarNote} (Demo)
        </span>
      </div>
    </aside>
  );
}