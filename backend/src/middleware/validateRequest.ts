import type { NextFunction, Request, Response } from 'express';
import type { SectorId, TemporalWindowId, TheatreId } from '../../../shared/types/intelligence';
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

const VALID_WINDOWS: ReadonlySet<TemporalWindowId> = new Set(['today', '7d', '30d', 'custom']);

const VALID_THEATRES: ReadonlySet<TheatreId> = new Set([
  'indo-pacific',
  'europe-nato',
  'middle-east',
  'north-america-arctic',
]);

export function validateFilterQuery(req: Request, _res: Response, next: NextFunction): void {
  const { sector, window: timeWindow, theatre, position } = req.query;
  const errors: string[] = [];

  if (typeof sector === 'string' && sector.length > 0 && !VALID_SECTORS.has(sector as SectorId)) {
    errors.push(`Invalid sector "${sector}". Allowed values: ${Array.from(VALID_SECTORS).join(', ')}`);
  }

  if (
    typeof timeWindow === 'string' &&
    timeWindow.length > 0 &&
    !VALID_WINDOWS.has(timeWindow as TemporalWindowId)
  ) {
    errors.push(`Invalid window "${timeWindow}". Allowed values: ${Array.from(VALID_WINDOWS).join(', ')}`);
  }

  if (
    typeof theatre === 'string' &&
    theatre.length > 0 &&
    !VALID_THEATRES.has(theatre as TheatreId)
  ) {
    errors.push(`Invalid theatre "${theatre}". Allowed values: ${Array.from(VALID_THEATRES).join(', ')}`);
  }

  if (typeof position === 'string' && position.length > 0) {
    const parsed = Number(position);
    if (Number.isNaN(parsed) || parsed < 0 || parsed > 100) {
      errors.push('Query parameter "position" must be a number between 0 and 100.');
    }
  }

  if (errors.length > 0) {
    next(new HttpError(400, 'INVALID_QUERY_PARAMETERS', 'Request query validation failed.', errors));
    return;
  }

  next();
}

export function validateNewsletterBody(req: Request, _res: Response, next: NextFunction): void {
  const body = req.body as { email?: unknown } | undefined;
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email || !emailRegex.test(email)) {
    next(
      new HttpError(400, 'INVALID_EMAIL', 'A valid email address is required to subscribe to the dispatch.')
    );
    return;
  }

  next();
}
