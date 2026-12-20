import { db } from './src/config/db';

async function main() {
  try {
    await db.query(`
      ALTER TABLE articles
      DROP CONSTRAINT articles_classification_status_check;
    `);

    await db.query(`
      ALTER TABLE articles
      ADD CONSTRAINT articles_classification_status_check
      CHECK (
        classification_status IN (
          'automatic',
          'review',
          'unclassified',
          'rejected'
        )
      );
    `);

    console.log('Article classification constraint updated successfully.');
  } catch (error) {
    console.error('Constraint update failed:', error);
  } finally {
    await db.end();
  }
}

main();
