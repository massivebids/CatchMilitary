
import { COUNTRY_DOSSIERS } from '../models/demoData';
import { db } from '../config/db';

async function migrateExercises() {
  const client = await db.connect();

  try {
    await client.query('BEGIN');

    let inserted = 0;
    let skipped = 0;

    for (const entity of COUNTRY_DOSSIERS) {
      for (const [index, exercise] of entity.exercises.entries()) {
        const result = await client.query(
          `INSERT INTO exercises (
            entity_id,
            name,
            status,
            highlighted,
            display_order,
            is_demo_data
          )
          SELECT $1, $2, $3, $4, $5, $6
          WHERE NOT EXISTS (
            SELECT 1
            FROM exercises
            WHERE entity_id = $1 AND name = $2
          )`,
          [
            entity.id,
            exercise.name,
            exercise.status,
            exercise.highlighted ?? false,
            index,
            entity.isDemoData,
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

    console.log('Exercises migration completed!');
    console.log('Inserted:', inserted);
    console.log('Skipped:', skipped);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Exercises migration failed:', error);
    process.exitCode = 1;
  } finally {
    client.release();
    await db.end();
  }
}

migrateExercises();
