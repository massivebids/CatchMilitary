import { db } from './src/config/db';

async function main() {
  try {
    const result = await db.query(`
      SELECT
        conname AS constraint_name,
        pg_get_constraintdef(oid) AS definition
      FROM pg_constraint
      WHERE conrelid = 'articles'::regclass
        AND contype = 'c';
    `);

    console.log('\nARTICLE TABLE CHECK CONSTRAINTS:\n');
    console.table(result.rows);
  } catch (error) {
    console.error('Database inspection failed:', error);
  } finally {
    await db.end();
  }
}

main();
