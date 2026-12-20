
import { db } from '../config/db';
import { fetchRssFeed } from '../ingestion/rssFetcher';
import { classifyArticleDetailed } from '../ingestion/articleClassifier';

async function testArticleClassifier() {
  try {
    const queryResult = await db.query(
      `SELECT feed_url FROM sources WHERE name = $1`,
      ['Google News Defence']
    );

    if (!queryResult.rows.length || !queryResult.rows[0].feed_url) {
      throw new Error('Google News Defence feed URL not found.');
    }

    const articles = await fetchRssFeed(queryResult.rows[0].feed_url);

    const categoryNames: Record<number, string> = {
      1: 'Army',
      2: 'Navy',
      3: 'Air Force',
      4: 'Defence Tech',
      5: 'Geopolitics',
    };

    const counts = {
      automatic: 0,
      review: 0,
      unclassified: 0,
    };

    console.log(`Fetched ${articles.length} articles.\n`);

    for (const article of articles) {
      const classification = classifyArticleDetailed(
        article.title,
        article.summary
      );

      counts[classification.status]++;

      console.log({
        title: article.title,
        publisher: article.publisherName,
        category: classification.categoryId
          ? categoryNames[classification.categoryId]
          : 'Unclassified',
        status: classification.status,
        origin: classification.origin,
        scores: classification.scores,
      });
    }

    console.log('\n========== CLASSIFICATION SUMMARY ==========');
    console.log(`Total articles: ${articles.length}`);
    console.log(`Automatic: ${counts.automatic}`);
    console.log(`Review: ${counts.review}`);
    console.log(`Unclassified: ${counts.unclassified}`);
    console.log('============================================');
  } catch (error) {
    console.error('Classifier test failed:', error);
  } finally {
    await db.end();
  }
}

testArticleClassifier();
