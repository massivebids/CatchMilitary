
import { db } from '../config/db';
import type {
  Article,
  ArticleCategory,
  ArticleSource,
  PaginatedArticles,
} from '../types';

export type ArticleStatus =
  | 'automatic'
  | 'review'
  | 'unclassified'
  | 'rejected';

export type PublicationStatus =
  | 'published'
  | 'pending'
  | 'unpublished';

export interface ArticleFilters {
  page?: number;
  limit?: number;
  category?: number;
  source?: number;
  q?: string;
  status?: ArticleStatus;
  publicationStatus?: PublicationStatus;
}

function mapArticle(row: Record<string, any>): Article {
  return {
    id: Number(row.id),
    title: row.title,
    summary: row.summary,
    content: row.content,
    url: row.url,
    imageUrl: row.image_url,
    author: row.author,
    publisherName: row.publisher_name,
    origin: row.origin ?? 'uncertain',
    classificationStatus:
      row.classification_status ?? 'unclassified',
    publicationStatus: row.publication_status ?? 'unpublished',
    sourceId: row.source_id === null ? null : Number(row.source_id),
    sourceName: row.source_name,
    categoryId:
      row.category_id === null ? null : Number(row.category_id),
    categoryName: row.category_name,
    publishedAt: row.published_at,
    createdAt: row.created_at,
  };
}

export async function listArticles(
  filters: ArticleFilters = {}
): Promise<PaginatedArticles> {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(100, Math.max(1, filters.limit ?? 20));
  const offset = (page - 1) * limit;
  const query = filters.q?.trim() ?? '';

  const values = [
    query,
    filters.category ?? null,
    filters.source ?? null,
    filters.status ?? null,
    filters.publicationStatus ?? null,
  ];

  const whereClause = `
    WHERE
      ($1::text = '' OR
        a.title ILIKE '%' || $1 || '%' OR
        COALESCE(a.summary, '') ILIKE '%' || $1 || '%')
      AND ($2::integer IS NULL OR a.category_id = $2)
      AND ($3::integer IS NULL OR a.source_id = $3)
      AND (
        $4::text IS NULL
        OR (
          $4::text = 'unclassified'
          AND (
            a.classification_status IS NULL
            OR a.classification_status = 'unclassified'
          )
        )
        OR a.classification_status = $4
      )
      AND (
        $5::text IS NULL
        OR a.publication_status = $5
      )
  `;

  const countResult = await db.query(
    `SELECT COUNT(*)::INTEGER AS total
     FROM articles a
     ${whereClause}`,
    values
  );

  const totalItems = Number(countResult.rows[0].total);

  const result = await db.query(
    `SELECT
       a.id,
       a.title,
       a.summary,
       a.content,
       a.url,
       a.image_url,
       a.author,
       a.publisher_name,
       a.origin,
       a.classification_status,
       a.publication_status,
       a.source_id,
       s.name AS source_name,
       a.category_id,
       c.name AS category_name,
       a.published_at,
       a.created_at
     FROM articles a
     LEFT JOIN sources s ON s.id = a.source_id
     LEFT JOIN categories c ON c.id = a.category_id
     ${whereClause}
     ORDER BY a.published_at DESC NULLS LAST, a.id DESC
     LIMIT $6 OFFSET $7`,
    [...values, limit, offset]
  );

  return {
    items: result.rows.map(mapArticle),
    pagination: {
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    },
  };
}

export async function getArticleById(
  id: number
): Promise<Article | null> {
  const result = await db.query(
    `SELECT
       a.id,
       a.title,
       a.summary,
       a.content,
       a.url,
       a.image_url,
       a.author,
       a.publisher_name,
       a.origin,
       a.classification_status,
       a.publication_status,
       a.source_id,
       s.name AS source_name,
       a.category_id,
       c.name AS category_name,
       a.published_at,
       a.created_at
     FROM articles a
     LEFT JOIN sources s ON s.id = a.source_id
     LEFT JOIN categories c ON c.id = a.category_id
     WHERE a.id = $1`,
    [id]
  );

  return result.rows.length > 0 ? mapArticle(result.rows[0]) : null;
}

async function updateArticleStatus(
  id: number,
  status: ArticleStatus,
  publicationStatus: PublicationStatus,
  categoryId?: number
): Promise<Article | null> {
  const result = await db.query(
    `UPDATE articles
     SET
       classification_status = $2,
       publication_status = $3,
       category_id = COALESCE($4::integer, category_id)
     WHERE id = $1
     RETURNING id`,
    [id, status, publicationStatus, categoryId ?? null]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return getArticleById(id);
}

export async function approveArticle(
  id: number
): Promise<Article | null> {
  return updateArticleStatus(id, 'automatic', 'published');
}

export async function rejectArticle(
  id: number
): Promise<Article | null> {
  return updateArticleStatus(id, 'rejected', 'unpublished');
}

export async function classifyArticle(
  id: number,
  categoryId: number
): Promise<Article | null> {
  return updateArticleStatus(id, 'automatic', 'pending', categoryId);
}

export async function listCategories(): Promise<ArticleCategory[]> {
  const result = await db.query(
    `SELECT
       c.id,
       c.name,
       COUNT(a.id)::INTEGER AS article_count
     FROM categories c
     LEFT JOIN articles a ON a.category_id = c.id
     GROUP BY c.id, c.name
     ORDER BY c.name`
  );

  return result.rows.map((row) => ({
    id: Number(row.id),
    name: row.name,
    articleCount: Number(row.article_count),
  }));
}

export async function listSources(): Promise<ArticleSource[]> {
  const result = await db.query(
    `SELECT
       s.id,
       s.name,
       s.feed_url,
       s.website_url,
       COUNT(a.id)::INTEGER AS article_count
     FROM sources s
     LEFT JOIN articles a ON a.source_id = s.id
     GROUP BY s.id, s.name, s.feed_url, s.website_url
     ORDER BY s.name`
  );

  return result.rows.map((row) => ({
    id: Number(row.id),
    name: row.name,
    feedUrl: row.feed_url,
    websiteUrl: row.website_url,
    articleCount: Number(row.article_count),
  }));
}
