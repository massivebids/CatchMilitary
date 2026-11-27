import { FileText, History, Layers, Volume2, VolumeX } from 'lucide-react';
import { MouseEvent, useRef } from 'react';
import type { MapProjection, TimelineFeedEvent, TimelineMarker } from '../../types';

interface TimelineProps {
  positionPercent: number;
  onPositionChange: (percent: number) => void;
  markers: TimelineMarker[];
  events: TimelineFeedEvent[];
  activeMarkerId: string | null;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  projection: MapProjection;
  onToggleProjection: () => void;
  onExportBrief: () => void;
  onSelectMarker: (marker: TimelineMarker) => void;
  onSelectFeedEvent: (event: TimelineFeedEvent) => void;
}

export function Timeline({
  positionPercent,
  onPositionChange,
  markers,
  events,
  activeMarkerId,
  audioEnabled,
  onToggleAudio,
  projection,
  onToggleProjection,
  onExportBrief,
  onSelectMarker,
  onSelectFeedEvent,
}: TimelineProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  function updateFromClientX(clientX: number) {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = Math.round(((clientX - rect.left) / rect.width) * 100);
    onPositionChange(Math.max(0, Math.min(100, pct)));
  }

  function handleTrackClick(e: MouseEvent<HTMLDivElement>) {
    updateFromClientX(e.clientX);
  }

  function handleScrubStart(e: MouseEvent<HTMLDivElement>) {
    e.preventDefault();
    updateFromClientX(e.clientX);

    const handleMove = (moveEvent: globalThis.MouseEvent) => {
      updateFromClientX(moveEvent.clientX);
    };
    const handleUp = () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
  }

  return (
    <section
      className="w-full bg-surface-container-high border-t border-tactical-border p-space-md flex flex-col gap-space-sm"
      aria-label="Scrubbable 24-Hour Global Telemetry Timeline"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm flex-wrap">
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold flex items-center gap-space-xs">
            <History className="w-4 h-4 text-secondary" aria-hidden="true" />
            <span>SCRUBBABLE 24-HOUR GLOBAL TELEMETRY</span>
          </span>
          <span className="font-label-sm text-label-sm text-outline">|</span>
          <span className="font-label-sm text-label-sm text-on-surface-variant">
            TIMELINE WINDOW: T-24H TO REALTIME CURRENT
          </span>
        </div>

        <div className="flex items-center gap-space-sm flex-wrap">
          <button
            type="button"
            onClick={onToggleAudio}
            aria-pressed={audioEnabled}
            className="flex items-center gap-space-xs px-space-sm py-1 bg-surface-container border border-tactical-border text-on-surface-variant hover:text-on-surface transition-colors font-label-sm text-label-sm uppercase"
          >
            {audioEnabled ? (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>Audio Ticker: {audioEnabled ? 'ON' : 'MUTED'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleProjection}
            className="flex items-center gap-space-xs px-space-sm py-1 bg-surface-container border border-tactical-border text-on-surface-variant hover:text-on-surface transition-colors font-label-sm text-label-sm uppercase"
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Projection: {projection}</span>
          </button>

          <button
            type="button"
            onClick={onExportBrief}
            className="flex items-center gap-space-xs px-space-sm py-1 bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider font-semibold hover:bg-primary-fixed transition-colors"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>EXPORT INTELLIGENCE PDF</span>
          </button>
        </div>
      </div>

      {/* Timeline Scrubber Track */}
      <div className="relative w-full bg-surface-container-lowest border border-tactical-border p-space-sm flex flex-col gap-space-xs">
        <div
          ref={trackRef}
          onClick={handleTrackClick}
          role="slider"
          aria-label="24-hour telemetry timeline scrubber"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={positionPercent}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') onPositionChange(Math.max(0, positionPercent - 5));
            if (e.key === 'ArrowRight') onPositionChange(Math.min(100, positionPercent + 5));
          }}
          className="relative w-full h-3 bg-surface-container cursor-pointer flex items-center select-none"
        >
          {/* Elapsed fill */}
          <div className="bg-secondary h-full" style={{ width: `${positionPercent}%` }} />

          {/* Draggable Playhead Indicator */}
          <div
            onMouseDown={handleScrubStart}
            style={{ left: `${positionPercent}%` }}
            className="absolute -top-1.5 -translate-x-1/2 w-4 h-6 bg-primary flex items-center justify-center cursor-ew-resize z-20"
            title={`Timeline Position: ${positionPercent}%`}
          >
            <div className="w-0.5 h-3 bg-on-primary" />
          </div>

          {/* Incident Markers */}
          {markers.map((marker) => {
            const bgClass =
              marker.tone === 'tertiary'
                ? 'bg-tertiary'
                : marker.tone === 'primary'
                ? 'bg-primary'
                : marker.tone === 'secondary'
                ? 'bg-secondary'
                : 'bg-outline';
            const isActive = marker.id === activeMarkerId;

            return (
              <button
                key={marker.id}
                type="button"
                title={marker.title}
                aria-label={marker.title}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectMarker(marker);
                }}
                style={{ left: `${marker.positionPercent}%` }}
                className={`absolute -translate-x-1/2 w-2.5 h-2.5 z-10 ${bgClass} ${
                  marker.pulse ? 'animate-pulse' : ''
                } ${isActive ? 'ring-1 ring-primary' : ''}`}
              />
            );
          })}
        </div>

        {/* Time Stamps Bar */}
        <div className="flex items-center justify-between text-[11px] font-label-sm text-outline pt-1 tabular-nums-strict">
          <span>T-24H (14:00)</span>
          <span className="hidden sm:inline">T-18H (20:00)</span>
          <span>T-12H (02:00)</span>
          <span className="hidden sm:inline">T-6H (08:00)</span>
          <span className="text-primary font-semibold">T-0H CURRENT ({positionPercent}%)</span>
          <span>+6H FORECAST</span>
        </div>
      </div>

      {/* Live Micro Event Feed */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-space-xs pt-space-xs">
        {events.map((event) => {
          const isHighlighted = event.markerId === activeMarkerId;
          const badgeToneClass =
            event.tone === 'tertiary'
              ? 'text-tertiary'
              : event.tone === 'secondary'
              ? 'text-secondary'
              : 'text-primary';

          return (
            <button
              key={event.id}
              type="button"
              onClick={() => onSelectFeedEvent(event)}
              className={`p-space-xs bg-surface-container hover:bg-surface-container-highest border text-left flex items-center justify-between gap-space-xs transition-colors ${
                isHighlighted ? 'border-primary-container' : 'border-tactical-border/70'
              }`}
            >
              <span
                className={`font-label-sm text-[10px] uppercase font-semibold shrink-0 tabular-nums-strict ${badgeToneClass}`}
              >
                {event.badge}
              </span>
              <span className="font-body-sm text-[12px] text-on-surface truncate">
                {event.summary}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
