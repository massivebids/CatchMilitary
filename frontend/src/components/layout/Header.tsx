import { Bookmark, Search } from 'lucide-react';
import { Fragment } from 'react';
import type { SectorId, TelemetryOverview } from '../../types';
import { Navigation } from './Navigation';

interface SectorWireItem {
  label: string;
  sectorId: SectorId;
}

const SECTOR_WIRE_ITEMS: SectorWireItem[] = [
  { label: 'Aviation', sectorId: 'aviation' },
  { label: 'Naval', sectorId: 'naval' },
  { label: 'Drones & Autonomous', sectorId: 'drones' },
  { label: 'Hypersonic & AD', sectorId: 'hypersonic' },
  { label: 'Land Warfare', sectorId: 'conflicts' },
  { label: 'AI & Cyber', sectorId: 'labs' },
  { label: 'SATDEF', sectorId: 'labs' },
  { label: 'DRDO & Labs', sectorId: 'labs' },
];

interface HeaderProps {
  activeNav: string;
  onSelectNav: (navId: string) => void;
  activeSector: SectorId;
  onSelectSector: (sector: SectorId) => void;
  onFocusSearch: () => void;
  bookmarkCount: number;
  showBookmarksOnly: boolean;
  onToggleBookmarksOnly: () => void;
  telemetry: TelemetryOverview | null;
}

export function Header({
  activeNav,
  onSelectNav,
  activeSector,
  onSelectSector,
  onFocusSearch,
  bookmarkCount,
  showBookmarksOnly,
  onToggleBookmarksOnly,
  telemetry,
}: HeaderProps) {
  const defconShort = telemetry?.defconShort ?? 'DEFCON: ELEVATED';
  const alertTime = telemetry?.breakingAlerts.timestampUtc ?? '03:42 UTC';
  const alertPrimary =
    telemetry?.breakingAlerts.primary ??
    'INDO-PACIFIC: Joint carrier strike group exercises commence in Philippine Sea';
  const alertSecondary =
    telemetry?.breakingAlerts.secondary ??
    'BALTIC: Enhanced underwater sonar perimeter activated';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface/95 backdrop-blur-md border-b border-tactical-border">
      {/* Main Command Header */}
      <div className="h-20 w-full px-gutter lg:px-gutter-desktop mx-auto flex items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-md shrink-0">
          <img
            src="/assets/catchmilitary-emblem.svg"
            alt="CatchMilitary Master Logo"
            className="h-8 w-8 object-contain shrink-0"
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-space-xs">
              <span className="font-headline-sm text-headline-sm uppercase tracking-wider text-primary">
                CATCHMILITARY
              </span>
              <span className="px-space-xs py-0.5 bg-surface-container-high text-secondary font-label-sm text-label-sm border-l-2 border-secondary">
                INTEL COMMAND // V4.8
              </span>
            </div>
            <span className="hidden xl:block font-label-sm text-label-sm text-outline tracking-wider">
              DEFENCE INTELLIGENCE PLATFORM
            </span>
          </div>
        </div>

        <Navigation activeNav={activeNav} onSelectNav={onSelectNav} />

        <div className="flex items-center gap-space-sm shrink-0">
          <button
            type="button"
            onClick={onFocusSearch}
            className="hidden sm:flex items-center gap-space-xs px-space-sm py-1.5 bg-surface-container-low hover:bg-surface-container border border-tactical-border text-on-surface-variant hover:text-on-surface transition-colors"
            title="Focus Geo Intel Search (Cmd/Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="font-label-sm text-label-sm uppercase tracking-wider">Search</span>
            <kbd className="px-1.5 py-0.5 bg-surface-container-high text-outline font-label-sm text-label-sm">
              ⌘K
            </kbd>
          </button>

          <div
            className="hidden md:flex items-center gap-space-xs px-space-sm py-1 bg-surface-container-lowest border border-tactical-border"
            title="Demonstration posture indicator from Stitch prototype"
          >
            <span className="w-2 h-2 bg-secondary animate-pulse" />
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              {defconShort}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleBookmarksOnly}
            aria-pressed={showBookmarksOnly}
            title={
              showBookmarksOnly
                ? 'Showing bookmarked dispatches only (click to show all)'
                : 'Filter to bookmarked dispatches'
            }
            className={`flex items-center gap-space-xs px-space-xs py-1 border transition-colors ${
              showBookmarksOnly
                ? 'border-tactical-sand bg-surface-container text-primary'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Bookmark className="w-4 h-4" aria-hidden="true" />
            <span className="px-1 bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold tabular-nums-strict">
              {bookmarkCount}
            </span>
          </button>

          <div className="flex items-center gap-space-xs pl-space-xs border-l border-outline-variant/40">
            <div className="hidden xl:flex flex-col text-right">
              <span className="font-label-sm text-label-sm font-semibold text-primary">
                Col. S. Vance
              </span>
              <span className="font-label-sm text-[10px] text-outline leading-tight">
                Sr. Strategic Analyst
              </span>
            </div>
            <div
              className="w-8 h-8 bg-surface-container-high border border-tactical-border flex items-center justify-center font-label-sm text-label-sm font-semibold text-primary shrink-0"
              aria-label="Col. S. Vance"
            >
              SV
            </div>
          </div>
        </div>
      </div>

      {/* Sector Wire Sub-Header */}
      <div className="h-10 w-full px-gutter lg:px-gutter-desktop bg-surface-container-lowest border-t border-tactical-border flex items-center justify-between overflow-x-auto no-scrollbar whitespace-nowrap">
        <div className="flex items-center gap-space-md shrink-0 pr-space-md">
          <span className="font-label-sm text-label-sm text-outline uppercase tracking-widest">
            SECTOR WIRE
          </span>
          <div className="flex items-center gap-space-sm text-on-surface-variant">
            {SECTOR_WIRE_ITEMS.map((item, idx) => {
              const isSelected = activeSector === item.sectorId && activeSector !== 'all';
              return (
                <Fragment key={item.label}>
                  {idx > 0 ? <span className="text-outline-variant">/</span> : null}
                  <button
                    type="button"
                    onClick={() =>
                      onSelectSector(activeSector === item.sectorId ? 'all' : item.sectorId)
                    }
                    className={`font-label-sm text-label-sm transition-colors ${
                      isSelected ? 'text-primary font-semibold' : 'hover:text-primary'
                    }`}
                  >
                    {item.label}
                  </button>
                </Fragment>
              );
            })}
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm pl-space-md border-l border-outline-variant/30 shrink-0">
          <span className="px-1.5 py-0.5 bg-error-container text-on-error-container font-semibold uppercase">
            ALERT [{alertTime}]
          </span>
          <span className="text-on-surface">{alertPrimary}</span>
          <span className="text-outline-variant">•</span>
          <span className="text-outline">{alertSecondary}</span>
        </div>
      </div>
    </header>
  );
}
