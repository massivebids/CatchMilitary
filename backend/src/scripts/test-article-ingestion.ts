
import { db } from '../config/db';
import { runArticleIngestionDryRun } from '../ingestion/articleIngestionService';

async function main() {
  try {
    console.log('\n========== RSS INGESTION DRY RUN ==========\n');
    console.log('Mode: DRY RUN (no database inserts or updates)\n');

    const results = await runArticleIngestionDryRun();

    for (const result of results) {
      console.log(`\nSource: ${result.sourceName} (ID: ${result.sourceId})`);
      console.log('-------------------------------------------');
      console.log(`Fetched:       ${result.fetched}`);
      console.log(`New articles:  ${result.newArticles}`);
      console.log(`Duplicates:    ${result.duplicates}`);
      console.log(`Automatic:     ${result.automatic}`);
      console.log(`Review:        ${result.review}`);
      console.log(`Unclassified:  ${result.unclassified}`);

      if (result.errors.length > 0) {
        console.log('Errors:');
        for (const error of result.errors) {
          console.log(`- ${error}`);
        }
      }
    }

    console.log('\n========== DRY RUN COMPLETED ==========\n');
  } catch (error) {
    console.error('Ingestion dry run failed:', error);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
}

main();
