
import { COUNTRY_DOSSIERS } from '../models/demoData';
import { db } from '../config/db';

async function migrateEntityMetrics() {
  const client = await db.connect();

  try {
    await client.query('BEGIN');

    let inserted = 0;
    let skipped = 0;

    for (const entity of COUNTRY_DOSSIERS) {
      for (const [index, metric] of entity.metrics.entries()) {
        const result = await client.query(
          `INSERT INTO entity_metrics (
            entity_id,
            label,
            value,
            sublabel,
            verified,
            accent,
            display_order,
            is_demo_data
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          ON CONFLICT DO NOTHING`,
          [
            entity.id,
            metric.label,
            metric.value,
            metric.sublabel,
            metric.verified ?? false,
            metric.accent ?? 'neutral',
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

    console.log('Entity metrics migration completed!');
    console.log('Inserted:', inserted);
    console.log('Skipped:', skipped);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Entity metrics migration failed:', error);
    process.exitCode = 1;
  } finally {
    client.release();
    await db.end();
  }
}

migrateEntityMetrics();
