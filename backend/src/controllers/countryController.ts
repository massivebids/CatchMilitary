import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../middleware/errorHandler';
import { getCountryDossier, listCountries } from '../services/countryService';
import type { SectorId, TemporalWindowId, TheatreId } from '../types';
import { sendSuccess } from '../utils/apiResponse';

export function handleListCountries(req: Request, res: Response): void {
  const q = typeof req.query.q === 'string' ? req.query.q : undefined;
  const theatre = typeof req.query.theatre === 'string' ? (req.query.theatre as TheatreId) : undefined;
  const sector = typeof req.query.sector === 'string' ? (req.query.sector as SectorId) : undefined;
  const timeWindow =
    typeof req.query.window === 'string' ? (req.query.window as TemporalWindowId) : undefined;

  const countries = listCountries({ q, theatre, sector, window: timeWindow });
  sendSuccess(res, countries, 'Demonstration country and theatre profiles.');
}

export function handleGetCountryDossier(req: Request, res: Response, next: NextFunction): void {
  const countryId = req.params.id;
  const sector = typeof req.query.sector === 'string' ? (req.query.sector as SectorId) : undefined;
  const timeWindow =
    typeof req.query.window === 'string' ? (req.query.window as TemporalWindowId) : undefined;

  const dossier = getCountryDossier(countryId, sector, timeWindow);
  if (!dossier) {
    next(new HttpError(404, 'COUNTRY_NOT_FOUND', `No intelligence dossier found for "${countryId}".`));
    return;
  }

  sendSuccess(res, dossier, 'Demonstration dossier values derived from the supplied Stitch interface.');
}
