
import { GLOBE_LOCATIONS } from '../models/demoData';
import { db } from '../config/db';

async function migrateGlobeLocations() {
  const client = await db.connect();

  // These markers do not have a suitable matching entity.
  const unlinkedMarkers = new Set([
    'loc-uk',
    'loc-france',
    'loc-australia',
    'loc-brazil',
  ]);

  try {
    await client.query('BEGIN');

    let inserted = 0;
    let skipped = 0;

    for (const location of GLOBE_LOCATIONS) {
      const entityId = unlinkedMarkers.has(location.id)
        ? null
        : location.countryId;

      const result = await client.query(
        `INSERT INTO globe_locations (
          id,
          entity_id,
          name,
          latitude,
          longitude,
          color,
          size,
          alert,
          sector,
          is_demo_data
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, TRUE)
        ON CONFLICT (id) DO NOTHING`,
        [
          location.id,
          entityId,
          location.name,
          location.lat,
          location.lon,
          location.color,
          location.size,
          location.alert,
          location.sector,
        ]
      );

      if (result.rowCount === 1) {
        inserted++;
      } else {
        skipped++;
      }
    }

    await client.query('COMMIT');

    console.log('Globe locations migration completed!');
    console.log('Inserted:', inserted);
    console.log('Skipped:', skipped);
    console.log('Total source markers:', GLOBE_LOCATIONS.length);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Globe locations migration failed:', error);
    process.exitCode = 1;
  } finally {
    client.release();
    await db.end();
  }
}

migrateGlobeLocations();
