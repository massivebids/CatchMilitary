
import type { NextFunction, Request, Response } from 'express';
import type {
  SectorId,
  TemporalWindowId,
  TheatreId,
} from '../../../shared/types/intelligence';
import { HttpError } from './errorHandler';

const VALID_SECTORS: ReadonlySet<SectorId> = new Set([
  'all',
  'conflicts',
  'aviation',
  'naval',
  'drones',
  'hypersonic',
  'labs',
]);

const VALID_WINDOWS: ReadonlySet<TemporalWindowId> = new Set([
  'today',
  '7d',
  '30d',
  'custom',
]);

const VALID_THEATRES: ReadonlySet<TheatreId> = new Set([
  'indo-pacific',
  'europe-nato',
  'middle-east',
  'north-america-arctic',
]);

const VALID_ARTICLE_STATUSES: ReadonlySet<string> = new Set([
  'automatic',
  'review',
  'unclassified',
  'rejected',
]);

const VALID_PUBLICATION_STATUSES: ReadonlySet<string> = new Set([
  'published',
  'pending',
  'unpublished',
]);

export function validateFilterQuery(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const { sector, window: timeWindow, theatre, position } = req.query;
  const errors: string[] = [];

  if (
    typeof sector === 'string' &&
    sector.length > 0 &&
    !VALID_SECTORS.has(sector as SectorId)
  ) {
    errors.push(
      `Invalid sector "${sector}". Allowed values: ${Array.from(VALID_SECTORS).join(', ')}`
    );
  }

  if (
    typeof timeWindow === 'string' &&
    timeWindow.length > 0 &&
    !VALID_WINDOWS.has(timeWindow as TemporalWindowId)
  ) {
    errors.push(
      `Invalid window "${timeWindow}". Allowed values: ${Array.from(VALID_WINDOWS).join(', ')}`
    );
  }

  if (
    typeof theatre === 'string' &&
    theatre.length > 0 &&
    !VALID_THEATRES.has(theatre as TheatreId)
  ) {
    errors.push(
      `Invalid theatre "${theatre}". Allowed values: ${Array.from(VALID_THEATRES).join(', ')}`
    );
  }

  if (typeof position === 'string' && position.length > 0) {
    const parsed = Number(position);

    if (Number.isNaN(parsed) || parsed < 0 || parsed > 100) {
      errors.push(
        'Query parameter "position" must be a number between 0 and 100.'
      );
    }
  }

  if (errors.length > 0) {
    next(
      new HttpError(
        400,
        'INVALID_QUERY_PARAMETERS',
        'Request query validation failed.',
        errors
      )
    );
    return;
  }

  next();
}

export function validateNewsletterBody(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const body = req.body as { email?: unknown } | undefined;
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email || !emailRegex.test(email)) {
    next(
      new HttpError(
        400,
        'INVALID_EMAIL',
        'A valid email address is required to subscribe to the dispatch.'
      )
    );
    return;
  }

  next();
}

export function validateArticleQuery(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const { page, limit, category, source, q, status, publicationStatus } =
    req.query;
  const errors: string[] = [];

  function isPositiveInteger(value: unknown): boolean {
    return (
      typeof value === 'string' &&
      /^\d+$/.test(value) &&
      Number(value) > 0
    );
  }

  if (page !== undefined && !isPositiveInteger(page)) {
    errors.push('Query parameter "page" must be a positive integer.');
  }

  if (limit !== undefined) {
    if (!isPositiveInteger(limit) || Number(limit) > 100) {
      errors.push(
        'Query parameter "limit" must be an integer between 1 and 100.'
      );
    }
  }

  if (category !== undefined && !isPositiveInteger(category)) {
    errors.push('Query parameter "category" must be a positive integer.');
  }

  if (source !== undefined && !isPositiveInteger(source)) {
    errors.push('Query parameter "source" must be a positive integer.');
  }

  if (q !== undefined && typeof q !== 'string') {
    errors.push('Query parameter "q" must be a string.');
  }

  if (
    status !== undefined &&
    (typeof status !== 'string' ||
      !VALID_ARTICLE_STATUSES.has(status))
  ) {
    errors.push(
      'Query parameter "status" must be automatic, review, unclassified, or rejected.'
    );
  }

  if (
    publicationStatus !== undefined &&
    (typeof publicationStatus !== 'string' ||
      !VALID_PUBLICATION_STATUSES.has(publicationStatus))
  ) {
    errors.push(
      'Query parameter "publicationStatus" must be published, pending, or unpublished.'
    );
  }

  if (errors.length > 0) {
    next(
      new HttpError(
        400,
        'INVALID_ARTICLE_QUERY',
        'Article query validation failed.',
        errors
      )
    );
    return;
  }

  next();
}