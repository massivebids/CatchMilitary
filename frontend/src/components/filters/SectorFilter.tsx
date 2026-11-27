import { Cpu, FlaskConical, Plane, Rocket, Ship } from 'lucide-react';
import type { SectorId, TelemetryOverview } from '../../types';

interface SectorFilterProps {
  activeSector: SectorId;
  onSelectSector: (sector: SectorId) => void;
  telemetry: TelemetryOverview | null;
}

export function SectorFilter({ activeSector, onSelectSector, telemetry }: SectorFilterProps) {
  const counts = telemetry?.sectorCounts ?? {
    all: 1420,
    conflicts: 18,
    aviation: 342,
    naval: 284,
    drones: 198,
    hypersonic: 167,
    labs: 115,
  };

  const rows: {
    id: SectorId;
    label: string;
    countLabel: string;
    isCritical?: boolean;
    icon: 'dot' | 'alert' | 'aviation' | 'naval' | 'drones' | 'hypersonic' | 'labs';
  }[] = [
    {
      id: 'all',
      label: 'All Developments',
      countLabel: counts.all.toLocaleString('en-US'),
      icon: 'dot',
    },
    {
      id: 'conflicts',
      label: 'Conflicts & Tensions',
      countLabel: `${counts.conflicts} ACTIVE`,
      isCritical: true,
      icon: 'alert',
    },
    {
      id: 'aviation',
      label: 'Military Aviation',
      countLabel: String(counts.aviation),
      icon: 'aviation',
    },
    {
      id: 'naval',
      label: 'Naval & Maritime',
      countLabel: String(counts.naval),
      icon: 'naval',
    },
    {
      id: 'drones',
      label: 'Drones & Autonomous',
      countLabel: String(counts.drones),
      icon: 'drones',
    },
    {
      id: 'hypersonic',
      label: 'Hypersonic & Missiles',
      countLabel: String(counts.hypersonic),
      icon: 'hypersonic',
    },
    {
      id: 'labs',
      label: 'Defence Labs & Research',
      countLabel: String(counts.labs),
      icon: 'labs',
    },
  ];

  function renderIcon(icon: (typeof rows)[number]['icon']) {
    switch (icon) {
      case 'dot':
        return <span className="w-1.5 h-1.5 bg-secondary shrink-0" />;
      case 'alert':
        return <span className="w-1.5 h-1.5 bg-tertiary animate-pulse shrink-0" />;
      case 'aviation':
        return <Plane className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'naval':
        return <Ship className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'drones':
        return <Cpu className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'hypersonic':
        return <Rocket className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'labs':
        return <FlaskConical className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    }
  }

  return (
    <div className="flex flex-col gap-space-xs">
      <div className="flex items-center justify-between">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">
          SECTOR SURVEILLANCE
        </span>
        <span className="font-label-sm text-label-sm text-primary tabular-nums-strict">
          {counts.all.toLocaleString('en-US')} ITEMS
        </span>
      </div>

      <div className="flex flex-col gap-1 font-body-sm text-body-sm">
        {rows.map((row) => {
          const isActive = row.id === activeSector;
          return (
            <button
              key={row.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectSector(row.id)}
              className={`flex items-center justify-between p-1.5 transition-colors text-left border-l-2 ${
                isActive
                  ? 'bg-surface-container border-l-primary-container text-primary font-medium'
                  : row.isCritical
                  ? 'bg-surface-container-low border-l-transparent text-tertiary font-medium hover:bg-surface-container-high'
                  : 'bg-surface-container-low border-l-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <span className="flex items-center gap-space-xs">
                {renderIcon(row.icon)}
                <span>{row.label}</span>
              </span>
              <span
                className={
                  row.isCritical
                    ? 'font-label-sm text-label-sm px-1 bg-on-tertiary-container text-tertiary tabular-nums-strict'
                    : 'font-label-sm text-label-sm text-outline tabular-nums-strict'
                }
              >
                {row.countLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
