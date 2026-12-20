
import { db } from '../config/db';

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

export async function getTimelineData(
  options: TimelineQueryOptions
): Promise<TimelinePayload> {
  const position =
    typeof options.position === 'number' &&
    !Number.isNaN(options.position)
      ? Math.max(0, Math.min(100, options.position))
      : 78;

  const sector =
    options.sector && options.sector !== 'all'
      ? options.sector
      : null;

  const window =
    options.window && options.window !== 'custom'
      ? options.window
      : null;

  const [markerResult, eventResult] = await Promise.all([
    db.query(
      `SELECT
        id,
        position_percent,
        timestamp_utc,
        title,
        tone,
        pulse,
        entity_id,
        sector,
        temporal_window
      FROM timeline_markers
      WHERE ($1::text IS NULL OR sector = $1)
        AND ($2::text IS NULL OR temporal_window = $2)
      ORDER BY position_percent`,
      [sector, window]
    ),

    db.query(
      `SELECT
        e.id,
        e.marker_id,
        e.badge,
        e.timestamp_utc,
        e.summary,
        e.tone,
        e.position_percent,
        ee.entity_id,
        e.sector,
        e.temporal_window,
        e.is_demo_data
      FROM events e
      LEFT JOIN event_entities ee
        ON ee.event_id = e.id
      WHERE ($1::text IS NULL OR e.sector = $1)
        AND ($2::text IS NULL OR e.temporal_window = $2)
        AND e.position_percent <= $3
      ORDER BY e.position_percent`,
      [sector, window, Math.max(position, 29)]
    ),
  ]);

  const markers: TimelineMarker[] = markerResult.rows.map((row) => ({
    id: row.id,
    positionPercent: Number(row.position_percent),
    timestampUtc: row.timestamp_utc,
    title: row.title,
    tone: row.tone,
    pulse: row.pulse,
    countryId: row.entity_id,
    sector: row.sector as SectorId,
    window: row.temporal_window as Exclude<
      TemporalWindowId,
      'custom'
    >,
  }));

  const events: TimelineFeedEvent[] = eventResult.rows.map((row) => ({
    id: row.id,
    markerId: row.marker_id ?? '',
    badge: row.badge,
    timestampUtc: row.timestamp_utc,
    summary: row.summary,
    tone: row.tone as TimelineFeedEvent['tone'],
    positionPercent: Number(row.position_percent),
    countryId: row.entity_id ?? '',
    sector: row.sector as SectorId,
    window: row.temporal_window as Exclude<
      TemporalWindowId,
      'custom'
    >,
    isDemoData: row.is_demo_data,
  }));

  const sortedByProximity = [...markers].sort(
    (a, b) =>
      Math.abs(a.positionPercent - position) -
      Math.abs(b.positionPercent - position)
  );

  return {
    positionPercent: position,
    markers,
    events,
    activeMarkerId: sortedByProximity[0]?.id ?? null,
  };
}
