import { ChevronDown, Compass, Flame, Globe, Shield } from 'lucide-react';
import type { TheatreId } from '../../types';

interface TheatreEntry {
  countryId: string;
  label: string;
  badge?: string;
  badgeTone?: 'active' | 'alert' | 'neutral';
}

interface TheatreGroup {
  id: TheatreId;
  title: string;
  defaultOpen?: boolean;
  icon: 'indo-pacific' | 'europe-nato' | 'middle-east' | 'north-america-arctic';
  entries: TheatreEntry[];
}

const THEATRE_GROUPS: TheatreGroup[] = [
  {
    id: 'indo-pacific',
    title: 'Indo-Pacific',
    defaultOpen: true,
    icon: 'indo-pacific',
    entries: [
      { countryId: 'india', label: 'India (Republic of India)', badge: 'ACTIVE', badgeTone: 'active' },
      { countryId: 'taiwan-strait', label: 'Taiwan Strait & ROC', badge: 'DEFCON 2', badgeTone: 'alert' },
      { countryId: 'south-china-sea', label: 'South China Sea / Spratlys', badge: '12 Patrols', badgeTone: 'neutral' },
      { countryId: 'japan', label: 'Japan & Ryukyu Chain', badge: 'Alert 4', badgeTone: 'neutral' },
      { countryId: 'korean-peninsula', label: 'Korean Peninsula (DMZ)', badge: 'Standby', badgeTone: 'neutral' },
    ],
  },
  {
    id: 'europe-nato',
    title: 'Europe & NATO',
    icon: 'europe-nato',
    entries: [
      { countryId: 'suwalki-corridor', label: 'Suwalki Corridor / Poland' },
      { countryId: 'black-sea', label: 'Black Sea Operational Sector' },
      { countryId: 'baltic-shield', label: 'Baltic Air Policing Shield' },
    ],
  },
  {
    id: 'middle-east',
    title: 'Middle East',
    icon: 'middle-east',
    entries: [
      { countryId: 'bab-el-mandeb', label: 'Bab el-Mandeb / Red Sea' },
      { countryId: 'strait-of-hormuz', label: 'Strait of Hormuz' },
      { countryId: 'levant-perimeter', label: 'Levant Theatre Perimeter' },
    ],
  },
  {
    id: 'north-america-arctic',
    title: 'North America & Arctic',
    icon: 'north-america-arctic',
    entries: [
      { countryId: 'united-states', label: 'NORAD Northern Perimeter' },
      { countryId: 'giuk-gap', label: 'GIUK Gap Maritime Monitoring' },
    ],
  },
];

interface TheatreCommandsProps {
  selectedCountryId: string;
  onSelectCountry: (countryId: string) => void;
}

export function TheatreCommands({ selectedCountryId, onSelectCountry }: TheatreCommandsProps) {
  function renderTheatreIcon(icon: TheatreGroup['icon']) {
    switch (icon) {
      case 'indo-pacific':
        return <Compass className="w-3.5 h-3.5 text-secondary shrink-0" aria-hidden="true" />;
      case 'europe-nato':
        return <Shield className="w-3.5 h-3.5 text-outline shrink-0" aria-hidden="true" />;
      case 'middle-east':
        return <Flame className="w-3.5 h-3.5 text-outline shrink-0" aria-hidden="true" />;
      case 'north-america-arctic':
        return <Globe className="w-3.5 h-3.5 text-outline shrink-0" aria-hidden="true" />;
    }
  }

  return (
    <div className="flex flex-col gap-space-xs">
      <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">
        THEATRE COMMANDS
      </span>
      <div className="space-y-1 font-body-sm text-body-sm">
        {THEATRE_GROUPS.map((group) => (
          <details
            key={group.id}
            open={group.defaultOpen}
            className="group bg-surface-container-low border border-tactical-border/60"
          >
            <summary className="flex items-center justify-between p-space-xs cursor-pointer select-none text-on-surface hover:bg-surface-container list-none">
              <span className="font-label-md text-label-md uppercase tracking-wider flex items-center gap-space-xs text-primary">
                {renderTheatreIcon(group.icon)}
                <span>{group.title}</span>
              </span>
              <ChevronDown
                className="w-4 h-4 text-outline transform group-open:rotate-180 transition-transform"
                aria-hidden="true"
              />
            </summary>
            <div className="p-space-xs bg-surface-container-lowest flex flex-col gap-1 text-on-surface-variant text-[13px] pl-space-sm border-t border-tactical-border/50">
              {group.entries.map((entry) => {
                const isSelected = entry.countryId === selectedCountryId;
                return (
                  <button
                    key={entry.countryId}
                    type="button"
                    onClick={() => onSelectCountry(entry.countryId)}
                    className={`text-left transition-colors flex items-center justify-between py-0.5 ${
                      isSelected ? 'text-secondary font-medium' : 'hover:text-primary'
                    }`}
                  >
                    <span>• {entry.label}</span>
                    {entry.badge ? (
                      <span
                        className={
                          entry.badgeTone === 'active'
                            ? 'font-label-sm text-[10px] bg-secondary-container text-on-secondary px-1'
                            : entry.badgeTone === 'alert'
                            ? 'font-label-sm text-[10px] text-tertiary'
                            : 'font-label-sm text-[10px] text-outline'
                        }
                      >
                        {entry.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
