
import { TIMELINE_FEED_EVENTS } from '../models/demoData';
import { db } from '../config/db';

async function migrateTimelineEvents() {
  const client = await db.connect();

  try {
    await client.query('BEGIN');

    let inserted = 0;
    let skipped = 0;

    for (const event of TIMELINE_FEED_EVENTS) {
      const accent =
        event.tone === 'primary' ? 'primary' : 'secondary';

      const result = await client.query(
        `INSERT INTO events (
          id,
          category,
          sector,
          headline,
          summary,
          tags,
          accent,
          occurred_at,
          is_demo_data,
          badge,
          timestamp_utc,
          tone,
          position_percent,
          temporal_window
        )
        SELECT
          $1, $2, $3, $4, $5, $6, $7, NULL, $8, $9, $10, $11, $12, $13
        WHERE NOT EXISTS (
          SELECT 1 FROM events WHERE id = $1
        )`,
        [
          event.id,
          event.sector,
          event.sector,
          event.badge,
          event.summary,
          [],
          accent,
          event.isDemoData,
          event.badge,
          event.timestampUtc,
          event.tone,
          event.positionPercent,
          event.window,
        ]
      );

      if (result.rowCount === 1) {
        inserted++;
      } else {
        skipped++;
      }

      await client.query(
        `INSERT INTO event_entities (
          event_id,
          entity_id,
          relationship
        )
        SELECT $1, $2, 'associated'
        WHERE NOT EXISTS (
          SELECT 1
          FROM event_entities
          WHERE event_id = $1 AND entity_id = $2
        )`,
        [event.id, event.countryId]
      );
    }

    await client.query('COMMIT');

    console.log('Timeline events migration completed!');
    console.log('Inserted:', inserted);
    console.log('Skipped:', skipped);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Timeline events migration failed:', error);
    process.exitCode = 1;
  } finally {
    client.release();
    await db.end();
  }
}

migrateTimelineEvents();
