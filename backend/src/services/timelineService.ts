import { TIMELINE_FEED_EVENTS, TIMELINE_MARKERS } from '../models/demoData';
import type {
  SectorId,
  TemporalWindowId,
  TimelineFeedEvent,
  TimelineMarker,
} from '../types';

export interface TimelineQueryOptions {
  position?: number;
  sector?: SectorId;
  window?: TemporalWindowId;
}

export interface TimelinePayload {
  positionPercent: number;
  markers: TimelineMarker[];
  events: TimelineFeedEvent[];
  activeMarkerId: string | null;
}

export function getTimelineData(options: TimelineQueryOptions): TimelinePayload {
  const position =
    typeof options.position === 'number' && !Number.isNaN(options.position)
      ? Math.max(0, Math.min(100, options.position))
      : 78;

  const markers = TIMELINE_MARKERS.filter((marker) => {
    if (options.sector && options.sector !== 'all' && marker.sector !== options.sector) {
      return false;
    }
    return true;
  });

  const events = TIMELINE_FEED_EVENTS.filter((event) => {
    if (options.sector && options.sector !== 'all' && event.sector !== options.sector) {
      return false;
    }
    return event.positionPercent <= Math.max(position, 29);
  });

  const sortedByProximity = [...markers].sort(
    (a, b) => Math.abs(a.positionPercent - position) - Math.abs(b.positionPercent - position)
  );

  return {
    positionPercent: position,
    markers,
    events: events.length > 0 ? events : TIMELINE_FEED_EVENTS,
    activeMarkerId: sortedByProximity[0]?.id ?? null,
  };
}
