import type { TelemetryOverview, TemporalWindowId } from '../../types';

interface TemporalFilterProps {
  activeWindow: TemporalWindowId;
  onSelectWindow: (windowId: TemporalWindowId) => void;
  customStartDate: string;
  customEndDate: string;
  onCustomDateChange: (field: 'start' | 'end', value: string) => void;
  telemetry: TelemetryOverview | null;
}

export function TemporalFilter({
  activeWindow,
  onSelectWindow,
  customStartDate,
  customEndDate,
  onCustomDateChange,
  telemetry,
}: TemporalFilterProps) {
  const todayCount = telemetry?.temporalCounts.today ?? 14;
  const sevenDayCount = telemetry?.temporalCounts['7d'] ?? 89;

  const options: { id: TemporalWindowId; label: string }[] = [
    { id: 'today', label: `Today (${todayCount})` },
    { id: '7d', label: `7 Days (${sevenDayCount})` },
    { id: '30d', label: '30 Days' },
    { id: 'custom', label: 'Custom Range' },
  ];

  return (
    <div className="flex flex-col gap-space-xs">
      <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">
        TEMPORAL WINDOW
      </span>
      <div className="grid grid-cols-2 gap-1 font-label-sm text-label-sm">
        {options.map((opt) => {
          const isActive = opt.id === activeWindow;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectWindow(opt.id)}
              className={
                isActive
                  ? 'py-1 px-space-xs bg-primary-container text-on-primary-container font-semibold uppercase text-center transition-colors'
                  : 'py-1 px-space-xs bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-semibold uppercase text-center transition-colors border border-tactical-border/50'
              }
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {activeWindow === 'custom' ? (
        <div className="grid grid-cols-2 gap-1 pt-1">
          <input
            type="date"
            value={customStartDate}
            onChange={(e) => onCustomDateChange('start', e.target.value)}
            aria-label="Custom range start date"
            className="bg-tactical-rail border border-tactical-border px-1.5 py-1 font-label-sm text-[11px] text-on-surface focus:outline-none focus:border-primary-container"
          />
          <input
            type="date"
            value={customEndDate}
            onChange={(e) => onCustomDateChange('end', e.target.value)}
            aria-label="Custom range end date"
            className="bg-tactical-rail border border-tactical-border px-1.5 py-1 font-label-sm text-[11px] text-on-surface focus:outline-none focus:border-primary-container"
          />
        </div>
      ) : null}
    </div>
  );
}
