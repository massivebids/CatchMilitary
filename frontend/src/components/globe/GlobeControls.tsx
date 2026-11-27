import { Check, LocateFixed, Plus, ZoomIn, ZoomOut } from 'lucide-react';
import type { GlobeLayersState, GlobePreset, GlobePresetId } from '../../types';

interface TopPresetBarProps {
  presets: GlobePreset[];
  activePreset: GlobePresetId;
  orbitalSyncStatus: string;
  onSelectPreset: (preset: GlobePreset) => void;
}

export function GlobePresetBar({
  presets,
  activePreset,
  orbitalSyncStatus,
  onSelectPreset,
}: TopPresetBarProps) {
  return (
    <div className="w-full z-20 flex flex-wrap items-center justify-between gap-space-xs bg-surface-container-high/90 backdrop-blur-md border border-tactical-border p-space-xs">
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
        {presets.map((preset) => {
          const isActive = preset.id === activePreset;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectPreset(preset)}
              className={
                isActive
                  ? 'px-space-sm py-1 bg-primary-container text-on-primary-container font-label-sm text-label-sm uppercase tracking-wider font-semibold transition-colors whitespace-nowrap'
                  : 'px-space-sm py-1 bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest font-label-sm text-label-sm uppercase tracking-wider transition-colors whitespace-nowrap'
              }
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-space-xs text-secondary font-label-sm text-label-sm px-1">
        <span className="w-2 h-2 bg-secondary animate-pulse" />
        <span>{orbitalSyncStatus}</span>
      </div>
    </div>
  );
}

interface GlobeControlsProps {
  layers: GlobeLayersState;
  onToggleLayer: (layerKey: keyof GlobeLayersState) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onRecenter: () => void;
}

const LAYER_BUTTONS: { key: keyof GlobeLayersState; label: string }[] = [
  { key: 'satelliteOrbits', label: 'Satellite Orbits' },
  { key: 'eezMaritimeLimits', label: 'EEZ Maritime Limits' },
  { key: 'radarCoverageOverlays', label: 'Radar Coverage Overlays' },
  { key: 'strategicChokepoints', label: 'Strategic Chokepoints' },
];

export function GlobeControls({
  layers,
  onToggleLayer,
  onZoomIn,
  onZoomOut,
  onRecenter,
}: GlobeControlsProps) {
  return (
    <div className="w-full z-20 flex flex-wrap items-center justify-between gap-space-sm bg-surface-container-high/90 backdrop-blur-md border border-tactical-border p-space-xs">
      <div className="flex items-center gap-space-xs flex-wrap">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline px-space-xs">
          LAYERS:
        </span>
        {LAYER_BUTTONS.map((btn) => {
          const active = layers[btn.key];
          return (
            <button
              key={btn.key}
              type="button"
              aria-pressed={active}
              onClick={() => onToggleLayer(btn.key)}
              className={
                active
                  ? 'flex items-center gap-1 px-space-xs py-1 bg-secondary-container text-on-secondary-container font-label-sm text-label-sm transition-colors'
                  : 'flex items-center gap-1 px-space-xs py-1 bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest font-label-sm text-label-sm transition-colors'
              }
            >
              {active ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{btn.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-space-xs">
        <button
          type="button"
          onClick={onZoomIn}
          title="Zoom in"
          aria-label="Zoom in"
          className="p-1 text-on-surface-variant hover:text-primary transition-colors"
        >
          <ZoomIn className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          title="Zoom out"
          aria-label="Zoom out"
          className="p-1 text-on-surface-variant hover:text-primary transition-colors"
        >
          <ZoomOut className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onRecenter}
          title="Recenter View"
          aria-label="Recenter View"
          className="p-1 text-on-surface-variant hover:text-primary transition-colors"
        >
          <LocateFixed className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
