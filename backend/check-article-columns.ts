import { db } from './src/config/db';

async function main() {
  const result = await db.query(`
    SELECT
      column_name,
      data_type,
      is_nullable,
      column_default
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'articles'
    ORDER BY ordinal_position;
  `);

  console.table(result.rows);
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});