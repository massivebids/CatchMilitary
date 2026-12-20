
import { db } from '../config/db';
import {
  HOTSPOT_OVERLAYS,
  GLOBE_PRESETS,
  TELEMETRY_OVERVIEW,
} from '../models/demoData';

import type {
  ChokepointItem,
  GlobeLocation,
  GlobePreset,
  HotspotOverlay,
  SectorId,
  TelemetryOverview,
} from '../types';

export interface GlobeDataPayload {
  locations: GlobeLocation[];
  hotspots: HotspotOverlay[];
  chokepoints: ChokepointItem[];
  presets: GlobePreset[];
}

export function getTelemetryOverview(): TelemetryOverview {
  return TELEMETRY_OVERVIEW;
}

function formatCoordinate(
  value: number,
  positiveDirection: 'N' | 'E',
  negativeDirection: 'S' | 'W'
): string {
  const absolute = Math.abs(value);
  const degrees = Math.floor(absolute);
  const roundedMinutes = Math.round((absolute - degrees) * 60);

  const finalDegrees =
    roundedMinutes === 60 ? degrees + 1 : degrees;

  const finalMinutes =
    roundedMinutes === 60 ? 0 : roundedMinutes;

  const direction =
    value >= 0 ? positiveDirection : negativeDirection;

  return `${String(finalDegrees).padStart(2, '0')}°${String(
    finalMinutes
  ).padStart(2, '0')}'${direction}`;
}

export async function getGlobeData(
  sector?: SectorId
): Promise<GlobeDataPayload> {
  const [locationResult, chokepointResult] = await Promise.all([
    db.query(
      `SELECT
        id,
        entity_id,
        name,
        latitude,
        longitude,
        color,
        size,
        alert,
        sector
      FROM globe_locations
      WHERE (
        $1::text IS NULL
        OR $1 = 'all'
        OR sector = $1
        OR alert = TRUE
      )
      ORDER BY id`,
      [sector ?? null]
    ),

    db.query(
      `SELECT
        id,
        entity_id,
        name,
        latitude,
        longitude
      FROM strategic_locations
      WHERE location_type = 'chokepoint'
      ORDER BY id`
    ),
  ]);

  const locations: GlobeLocation[] = locationResult.rows.map((row) => ({
    id: row.id,
    countryId: row.entity_id ?? '',
    name: row.name,
    lat: Number(row.latitude),
    lon: Number(row.longitude),
    color: row.color,
    size: Number(row.size),
    alert: row.alert,
    sector: row.sector as SectorId,
  }));

  const chokepoints: ChokepointItem[] =
    chokepointResult.rows.map((row) => {
      const lat = Number(row.latitude);
      const lon = Number(row.longitude);

      return {
        id: row.id,
        countryId: row.entity_id ?? '',
        name: row.name,
        coordinates: {
          lat,
          lon,
          latLabel: formatCoordinate(lat, 'N', 'S'),
          lonLabel: formatCoordinate(lon, 'E', 'W'),
        },
      };
    });

  return {
    locations,
    hotspots: HOTSPOT_OVERLAYS,
    chokepoints,
    presets: GLOBE_PRESETS,
  };
}
