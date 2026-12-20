
import { COUNTRY_DOSSIERS } from '../models/demoData';
import { db } from '../config/db';

async function migrateIndustrialNodes() {
  const client = await db.connect();

  try {
    await client.query('BEGIN');

    let inserted = 0;
    let skipped = 0;

    for (const entity of COUNTRY_DOSSIERS) {
      for (const [index, node] of entity.industrialNodes.entries()) {
        const result = await client.query(
          `INSERT INTO entity_industrial_nodes (
            entity_id,
            name,
            display_order,
            is_demo_data
          )
          SELECT $1, $2, $3, $4
          WHERE NOT EXISTS (
            SELECT 1
            FROM entity_industrial_nodes
            WHERE entity_id = $1 AND name = $2
          )`,
          [entity.id, node, index, entity.isDemoData]
        );

        if (result.rowCount === 1) {
          inserted++;
        } else {
          skipped++;
        }
      }
    }

    await client.query('COMMIT');

    console.log('Industrial nodes migration completed!');
    console.log('Inserted:', inserted);
    console.log('Skipped:', skipped);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Industrial nodes migration failed:', error);
    process.exitCode = 1;
  } finally {
    client.release();
    await db.end();
  }
}

migrateIndustrialNodes();
