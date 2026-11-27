import { Maximize2, Minimize2, Satellite } from 'lucide-react';
import { useUtcClock } from '../../hooks/useUtcClock';
import type { Coordinates, TelemetryOverview } from '../../types';

interface StatusBarProps {
  coordinates: Coordinates;
  telemetry: TelemetryOverview | null;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export function StatusBar({
  coordinates,
  telemetry,
  isFullscreen,
  onToggleFullscreen,
}: StatusBarProps) {
  const utcClock = useUtcClock();
  const altitudeKm = telemetry?.altitudeKm ?? 420;
  const defconStatus = telemetry?.defconStatus ?? 'DEFCON: 3 (ELEVATED)';
  const networkStatus = telemetry?.networkStatus ?? 'NETWORK: OSINT CONCORDANCE SYNCHRONIZED';
  const liveAssets = telemetry ? telemetry.liveAssetsTracked.toLocaleString('en-US') : '4,129';

  return (
    <section
      className="w-full bg-surface-container-lowest px-gutter lg:px-gutter-desktop py-space-sm border-b border-tactical-border flex flex-wrap items-center justify-between gap-space-md"
      aria-label="Geospatial Orbital Telemetry Status"
    >
      <div className="flex items-center gap-space-md flex-wrap">
        <div className="flex items-center gap-space-xs">
          <span className="w-2 h-2 bg-secondary animate-ping" />
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-semibold">
            GEOSPATIAL ORBITAL TELEMETRY
          </span>
        </div>
        <span className="text-outline-variant">/</span>
        <div className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-space-xs tabular-nums-strict">
          <Satellite className="w-3.5 h-3.5 text-secondary shrink-0" aria-hidden="true" />
          <span className="tracking-wider">
            LAT: {coordinates.latLabel} | LON: {coordinates.lonLabel} | ALT: {altitudeKm}KM |{' '}
            {defconStatus}
          </span>
        </div>
        <span className="hidden md:inline text-outline-variant">/</span>
        <span className="hidden md:inline font-label-sm text-label-sm text-outline tracking-wider">
          {networkStatus} (DEMO)
        </span>
      </div>

      <div className="flex items-center gap-space-sm">
        <div
          className="flex items-center bg-surface-container border border-tactical-border px-space-sm py-1 gap-space-xs tabular-nums-strict"
          title="Demonstration asset count from Stitch prototype"
        >
          <span className="font-label-sm text-label-sm text-outline uppercase">LIVE ASSETS:</span>
          <span className="font-label-sm text-label-sm text-secondary font-semibold">
            {liveAssets} TRACKED
          </span>
        </div>
        <div className="flex items-center bg-surface-container border border-tactical-border px-space-sm py-1 gap-space-xs tabular-nums-strict">
          <span className="font-label-sm text-label-sm text-outline uppercase">TIME:</span>
          <span className="font-label-sm text-label-sm text-primary font-semibold">{utcClock}</span>
        </div>
        <button
          type="button"
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Exit Fullscreen Canvas' : 'Toggle Fullscreen Canvas'}
          aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          className="p-1.5 bg-surface-container hover:bg-surface-container-high border border-tactical-border text-on-surface-variant hover:text-on-surface transition-colors"
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Maximize2 className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </section>
  );
}
