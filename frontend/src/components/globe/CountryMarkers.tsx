import type { HotspotOverlay } from '../../types';

interface CountryMarkersProps {
  hotspots: HotspotOverlay[];
  selectedCountryId: string;
  visible: boolean;
  onSelectCountry: (countryId: string) => void;
}

export function CountryMarkers({
  hotspots,
  selectedCountryId,
  visible,
  onSelectCountry,
}: CountryMarkersProps) {
  if (!visible) return null;

  return (
    <>
      {hotspots.map((hotspot) => {
        const isSelected = hotspot.countryId === selectedCountryId;
        const isFocus = hotspot.tone === 'focus' || isSelected;

        const badgeClass =
          hotspot.tone === 'focus'
            ? 'bg-secondary-container text-primary font-bold h-4 w-4 text-[10px]'
            : hotspot.tone === 'critical'
            ? 'bg-error text-on-error h-3.5 w-3.5 text-[8px] font-semibold'
            : hotspot.tone === 'primary'
            ? 'bg-primary text-on-primary h-3.5 w-3.5 text-[8px] font-semibold'
            : 'bg-secondary text-on-secondary h-3.5 w-3.5 text-[8px] font-semibold';

        return (
          <button
            key={hotspot.id}
            type="button"
            onClick={() => onSelectCountry(hotspot.countryId)}
            style={{ top: `${hotspot.topPercent}%`, left: `${hotspot.leftPercent}%` }}
            className="absolute z-30 flex flex-col items-center group cursor-pointer -translate-x-1/2 -translate-y-1/2 focus:outline-none"
            aria-label={`Select ${hotspot.label}`}
          >
            <span className={`relative flex ${isFocus ? 'h-4 w-4' : 'h-3.5 w-3.5'}`}>
              {hotspot.pulse || isSelected ? (
                <span
                  className={`animate-ping absolute inline-flex h-full w-full opacity-75 ${
                    hotspot.tone === 'critical' ? 'bg-tertiary' : 'bg-secondary'
                  }`}
                />
              ) : null}
              <span
                className={`relative inline-flex items-center justify-center ${badgeClass} ${
                  isSelected ? 'ring-1 ring-primary-container' : ''
                }`}
              >
                {hotspot.code}
              </span>
            </span>

            <span
              className={`${
                isFocus ? 'block' : 'hidden group-hover:block group-focus:block'
              } mt-1 px-space-xs py-0.5 bg-surface-container-high border border-tactical-border font-label-sm tracking-wider uppercase whitespace-nowrap ${
                hotspot.tone === 'critical'
                  ? 'text-tertiary text-[9px]'
                  : 'text-primary text-[10px]'
              }`}
            >
              {isSelected && hotspot.tone !== 'focus'
                ? `${hotspot.label.toUpperCase()} [FOCUS]`
                : hotspot.tooltip}
            </span>
          </button>
        );
      })}
    </>
  );
}
