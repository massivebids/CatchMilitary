
import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../middleware/errorHandler';
import {
  approveArticle,
  classifyArticle,
  getArticleById,
  listArticles,
  listCategories,
  listSources,
  rejectArticle,
} from '../services/articleService';
import { sendSuccess } from '../utils/apiResponse';

function getValidArticleId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function handleListArticles(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = req.query.page ? Number(req.query.page) : 1;
    const limit = req.query.limit ? Number(req.query.limit) : 20;

    const category = req.query.category
      ? Number(req.query.category)
      : undefined;

    const source = req.query.source
      ? Number(req.query.source)
      : undefined;

    const q =
      typeof req.query.q === 'string' ? req.query.q : undefined;

    const status =
      typeof req.query.status === 'string'
        ? (req.query.status as
            | 'automatic'
            | 'review'
            | 'unclassified'
            | 'rejected')
        : undefined;

    const publicationStatus =
      typeof req.query.publicationStatus === 'string'
        ? (req.query.publicationStatus as
            | 'published'
            | 'pending'
            | 'unpublished')
        : undefined;

    const articles = await listArticles({
      page,
      limit,
      category,
      source,
      q,
      status,
      publicationStatus,
    });

    sendSuccess(
      res,
      articles,
      'Articles retrieved from the database.',
      200,
      false
    );
  } catch (error) {
    next(error);
  }
}

export async function handleGetArticle(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = getValidArticleId(req.params.id);

    if (id === null) {
      next(
        new HttpError(
          400,
          'INVALID_ARTICLE_ID',
          'Article ID must be a positive integer.'
        )
      );
      return;
    }

    const article = await getArticleById(id);

    if (!article) {
      next(
        new HttpError(
          404,
          'ARTICLE_NOT_FOUND',
          `No article found with ID ${id}.`
        )
      );
      return;
    }

    sendSuccess(
      res,
      article,
      'Article retrieved from the database.',
      200,
      false
    );
  } catch (error) {
    next(error);
  }
}

export async function handleApproveArticle(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = getValidArticleId(req.params.id);

    if (id === null) {
      next(
        new HttpError(
          400,
          'INVALID_ARTICLE_ID',
          'Article ID must be a positive integer.'
        )
      );
      return;
    }

    const article = await approveArticle(id);

    if (!article) {
      next(
        new HttpError(
          404,
          'ARTICLE_NOT_FOUND',
          `No article found with ID ${id}.`
        )
      );
      return;
    }

    sendSuccess(res, article, 'Article approved successfully.', 200, false);
  } catch (error) {
    next(error);
  }
}

export async function handleRejectArticle(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = getValidArticleId(req.params.id);

    if (id === null) {
      next(
        new HttpError(
          400,
          'INVALID_ARTICLE_ID',
          'Article ID must be a positive integer.'
        )
      );
      return;
    }

    const article = await rejectArticle(id);

    if (!article) {
      next(
        new HttpError(
          404,
          'ARTICLE_NOT_FOUND',
          `No article found with ID ${id}.`
        )
      );
      return;
    }

    sendSuccess(res, article, 'Article rejected successfully.', 200, false);
  } catch (error) {
    next(error);
  }
}

export async function handleClassifyArticle(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = getValidArticleId(req.params.id);
    const categoryId = Number(req.body?.categoryId);

    if (id === null) {
      next(
        new HttpError(
          400,
          'INVALID_ARTICLE_ID',
          'Article ID must be a positive integer.'
        )
      );
      return;
    }

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      next(
        new HttpError(
          400,
          'INVALID_CATEGORY_ID',
          'Category ID must be a positive integer.'
        )
      );
      return;
    }

    const article = await classifyArticle(id, categoryId);

    if (!article) {
      next(
        new HttpError(
          404,
          'ARTICLE_NOT_FOUND',
          `No article found with ID ${id}.`
        )
      );
      return;
    }

    sendSuccess(
      res,
      article,
      'Article classified successfully.',
      200,
      false
    );
  } catch (error) {
    next(error);
  }
}

export async function handleListCategories(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const categories = await listCategories();

    sendSuccess(
      res,
      categories,
      'Article categories retrieved from the database.',
      200,
      false
    );
  } catch (error) {
    next(error);
  }
}

export async function handleListSources(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const sources = await listSources();

    sendSuccess(
      res,
      sources,
      'Article sources retrieved from the database.',
      200,
      false
    );
  } catch (error) {
    next(error);
  }
}