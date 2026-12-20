import { db } from './config/db';

async function checkEntities() {
  try {
    const result = await db.query(`
      SELECT id, code, name, entity_type, theatre, is_demo_data
      FROM entities
      ORDER BY id;
    `);

    console.table(result.rows);
    console.log('Total entities in database:', result.rowCount);
  } catch (error) {
    console.error('Verification failed:', error);
  } finally {
    await db.end();
  }
}

checkEntities();

