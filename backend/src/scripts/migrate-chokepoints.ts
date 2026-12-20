
import { CHOKEPOINTS } from '../models/demoData';
import { db } from '../config/db';

async function migrateChokepoints() {
  const client = await db.connect();

  try {
    await client.query('BEGIN');

    let inserted = 0;
    let skipped = 0;

    for (const point of CHOKEPOINTS) {
      const result = await client.query(
        `INSERT INTO strategic_locations (
          id,
          entity_id,
          name,
          location_type,
          latitude,
          longitude,
          description,
          sector,
          source_id,
          source_url,
          verification_status,
          is_demo_data
        )
        VALUES (
          $1, $2, $3, 'chokepoint', $4, $5,
          NULL, NULL, NULL, NULL, 'unverified', TRUE
        )
        ON CONFLICT (id) DO NOTHING`,
        [
          point.id,
          point.countryId,
          point.name,
          point.coordinates.lat,
          point.coordinates.lon,
        ]
      );

      if (result.rowCount === 1) {
        inserted++;
      } else {
        skipped++;
      }
    }

    await client.query('COMMIT');

    console.log('Chokepoints migration completed!');
    console.log('Inserted:', inserted);
    console.log('Skipped:', skipped);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Chokepoints migration failed:', error);
    process.exitCode = 1;
  } finally {
    client.release();
    await db.end();
  }
}

migrateChokepoints();
