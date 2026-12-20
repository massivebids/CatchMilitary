
import { TIMELINE_MARKERS } from '../models/demoData';
import { db } from '../config/db';

async function migrateTimelineMarkers() {
  const client = await db.connect();

  try {
    await client.query('BEGIN');

    let inserted = 0;
    let skipped = 0;

    for (const marker of TIMELINE_MARKERS) {
      const result = await client.query(
        `INSERT INTO timeline_markers (
          id,
          position_percent,
          timestamp_utc,
          title,
          tone,
          pulse,
          entity_id,
          sector,
          temporal_window,
          is_demo_data
        )
        SELECT $1, $2, $3, $4, $5, $6, $7, $8, $9, $10
        WHERE NOT EXISTS (
          SELECT 1
          FROM timeline_markers
          WHERE id = $1
        )`,
        [
          marker.id,
          marker.positionPercent,
          marker.timestampUtc,
          marker.title,
          marker.tone,
          marker.pulse ?? false,
          marker.countryId,
          marker.sector,
          marker.window,
          true,
        ]
      );

      if (result.rowCount === 1) {
        inserted++;
      } else {
        skipped++;
      }
    }

    await client.query('COMMIT');

    console.log('Timeline markers migration completed!');
    console.log('Inserted:', inserted);
    console.log('Skipped:', skipped);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Timeline markers migration failed:', error);
    process.exitCode = 1;
  } finally {
    client.release();
    await db.end();
  }
}

migrateTimelineMarkers();
