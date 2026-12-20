import { db } from '../config/db';

import type {
  StrategicLocation,
  StrategicLocationType,
  LocationVerificationStatus,
} from '../types';

export interface StrategicLocationFilters {
  type?: StrategicLocationType;
  sector?: string;
  entityId?: string;
  verificationStatus?: LocationVerificationStatus;
}

export async function getStrategicLocations(
  filters: StrategicLocationFilters = {}
): Promise<StrategicLocation[]> {
  const result = await db.query(
    `SELECT
      sl.id,
      sl.entity_id,
      sl.name,
      sl.location_type,
      sl.latitude,
      sl.longitude,
      sl.description,
      sl.sector,
      sl.source_id,
      sl.source_url,
      s.name AS source_name,
      sl.verification_status,
      sl.is_demo_data
    FROM strategic_locations sl
    LEFT JOIN sources s
      ON s.id = sl.source_id
    WHERE ($1::text IS NULL OR sl.location_type = $1)
      AND ($2::text IS NULL OR sl.sector = $2)
      AND ($3::text IS NULL OR sl.entity_id = $3)
      AND ($4::text IS NULL OR sl.verification_status = $4)
    ORDER BY sl.name`,
    [
      filters.type ?? null,
      filters.sector ?? null,
      filters.entityId ?? null,
      filters.verificationStatus ?? null,
    ]
  );

  return result.rows.map((row): StrategicLocation => ({
    id: row.id,
    entityId: row.entity_id,
    name: row.name,
    locationType: row.location_type,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    description: row.description,
    sector: row.sector,
    sourceId: row.source_id,
    sourceUrl: row.source_url,
    sourceName: row.source_name,
    verificationStatus: row.verification_status,
    isDemoData: row.is_demo_data,
  }));
}