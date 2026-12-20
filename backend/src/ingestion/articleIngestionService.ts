
import { db } from '../config/db';
import { fetchRssFeed } from './rssFetcher';
import { classifyArticleDetailed } from './articleClassifier';

interface IngestionSource {
  id: number;
  name: string;
  feed_url: string;
}

interface IngestionResult {
  sourceId: number;
  sourceName: string;
  fetched: number;
  newArticles: number;
  inserted: number;
  duplicates: number;
  automatic: number;
  review: number;
  unclassified: number;
  india: number;
  international: number;
  uncertain: number;
  errors: string[];
}

async function processArticleFeeds(
  insertArticles: boolean
): Promise<IngestionResult[]> {
  const sourceResult = await db.query<IngestionSource>(
    `SELECT id, name, feed_url
     FROM sources
     WHERE feed_url IS NOT NULL
       AND TRIM(feed_url) <> ''
     ORDER BY id`
  );

  const results: IngestionResult[] = [];

  for (const source of sourceResult.rows) {
    const result: IngestionResult = {
      sourceId: source.id,
      sourceName: source.name,
      fetched: 0,
      newArticles: 0,
      inserted: 0,
      duplicates: 0,
      automatic: 0,
      review: 0,
      unclassified: 0,
      india: 0,
      international: 0,
      uncertain: 0,
      errors: [],
    };

    try {
      const articles = await fetchRssFeed(source.feed_url);

      result.fetched = articles.length;

      for (const article of articles) {
        try {
          const classification = classifyArticleDetailed(
            article.title,
            article.summary
          );

          const existingResult = await db.query(
            `SELECT 1
             FROM articles
             WHERE url = $1
             LIMIT 1`,
            [article.url]
          );

          if (existingResult.rows.length > 0) {
            result.duplicates++;
            continue;
          }

          result.newArticles++;

          if (classification.status === 'automatic') {
            result.automatic++;
          } else if (classification.status === 'review') {
            result.review++;
          } else {
            result.unclassified++;
          }

          if (classification.origin === 'india') {
            result.india++;
          } else if (classification.origin === 'international') {
            result.international++;
          } else {
            result.uncertain++;
          }

          if (!insertArticles) {
            continue;
          }

          const publicationStatus =
            classification.status === 'automatic'
              ? 'published'
              : classification.status === 'review'
                ? 'pending'
                : 'unpublished';

          const parsedDate = article.publishedAt
            ? new Date(article.publishedAt)
            : null;

          const publishedAt =
            parsedDate && !Number.isNaN(parsedDate.getTime())
              ? parsedDate.toISOString()
              : null;

          const insertResult = await db.query(
            `INSERT INTO articles (
               title,
               summary,
               content,
               url,
               image_url,
               author,
               publisher_name,
               origin,
               classification_status,
               publication_status,
               source_id,
               category_id,
               published_at
             )
             VALUES (
               $1, $2, $3, $4, $5, $6,
               $7, $8, $9, $10, $11, $12, $13
             )
             ON CONFLICT (url) DO NOTHING
             RETURNING id`,
            [
              article.title,
              article.summary,
              article.content,
              article.url,
              article.imageUrl,
              article.author,
              article.publisherName,
              classification.origin,
              classification.status,
              publicationStatus,
              source.id,
              classification.categoryId,
              publishedAt,
            ]
          );

          if (insertResult.rows.length > 0) {
            result.inserted++;
          } else {
            // Another process may have inserted this URL
            // after our initial duplicate check.
            result.duplicates++;
          }
        } catch (error) {
          result.errors.push(
            `Article "${article.title}": ${
              error instanceof Error ? error.message : String(error)
            }`
          );
        }
      }
    } catch (error) {
      result.errors.push(
        `Feed error: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }

    results.push(result);
  }

  return results;
}

// Safe mode: reads and classifies articles without database inserts.
export async function runArticleIngestionDryRun(): Promise<IngestionResult[]> {
  return processArticleFeeds(false);
}

// Actual mode: inserts new articles into the database.
export async function runArticleIngestion(): Promise<IngestionResult[]> {
  return processArticleFeeds(true);
}