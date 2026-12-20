
import { COUNTRY_DOSSIERS } from '../models/demoData';
import { db } from '../config/db';

async function migrateDefenceDispatches() {
  const client = await db.connect();

  try {
    await client.query('BEGIN');

    let inserted = 0;
    let skipped = 0;

    for (const entity of COUNTRY_DOSSIERS) {
      for (const dispatch of entity.dispatches) {
        const result = await client.query(
          `INSERT INTO defence_dispatches (
            id,
            entity_id,
            category,
            sector,
            time_ago,
            temporal_window,
            headline,
            tags,
            accent,
            summary,
            is_demo_data
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
          ON CONFLICT (id) DO NOTHING`,
          [
            dispatch.id,
            dispatch.countryId,
            dispatch.category,
            dispatch.sector,
            dispatch.timeAgo,
            dispatch.window,
            dispatch.headline,
            dispatch.tags,
            dispatch.accent,
            dispatch.summary,
            dispatch.isDemoData,
          ]
        );

        if (result.rowCount === 1) {
          inserted++;
        } else {
          skipped++;
        }
      }
    }

    await client.query('COMMIT');

    console.log('Defence dispatches migration completed!');
    console.log('Inserted:', inserted);
    console.log('Skipped:', skipped);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Defence dispatches migration failed:', error);
    process.exitCode = 1;
  } finally {
    client.release();
    await db.end();
  }
}

migrateDefenceDispatches();
