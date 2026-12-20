import { db } from '../config/db';
import { fetchRssFeed } from '../ingestion/rssFetcher';

async function testRssFetch() {
  try {
    const result = await db.query(
      `SELECT id, name, feed_url
       FROM sources
       WHERE feed_url IS NOT NULL
       ORDER BY id`
    );

    for (const source of result.rows) {
      console.log(`\n========== ${source.name} ==========`);

      try {
        const articles = await fetchRssFeed(source.feed_url);

        console.log(`Articles fetched: ${articles.length}`);

        console.table(
          articles.slice(0, 5).map((article) => ({
            title: article.title,
            url: article.url,
            publishedAt: article.publishedAt,
            author: article.author,
          }))
        );
      } catch (error) {
        console.error(`Feed failed: ${source.name}`, error);
      }
    }
  } catch (error) {
    console.error('RSS test failed:', error);
  } finally {
    await db.end();
  }
}

testRssFetch();