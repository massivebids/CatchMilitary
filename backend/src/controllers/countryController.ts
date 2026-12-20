
import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../middleware/errorHandler';
import {
  getCountryDossier,
  listCountries,
} from '../services/countryService';
import type {
  SectorId,
  TemporalWindowId,
  TheatreId,
} from '../types';
import { sendSuccess } from '../utils/apiResponse';

export async function handleListCountries(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const q =
      typeof req.query.q === 'string' ? req.query.q : undefined;

    const theatre =
      typeof req.query.theatre === 'string'
        ? (req.query.theatre as TheatreId)
        : undefined;

    const sector =
      typeof req.query.sector === 'string'
        ? (req.query.sector as SectorId)
        : undefined;

    const timeWindow =
      typeof req.query.window === 'string'
        ? (req.query.window as TemporalWindowId)
        : undefined;

    const countries = await listCountries({
      q,
      theatre,
      sector,
      window: timeWindow,
    });

    sendSuccess(
      res,
      countries,
      'Country and theatre profiles retrieved from the database.'
    );
  } catch (error) {
    next(error);
  }
}

export async function handleGetCountryDossier(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const countryId = req.params.id;

    const sector =
      typeof req.query.sector === 'string'
        ? (req.query.sector as SectorId)
        : undefined;

    const timeWindow =
      typeof req.query.window === 'string'
        ? (req.query.window as TemporalWindowId)
        : undefined;

    const dossier = await getCountryDossier(
      countryId,
      sector,
      timeWindow
    );

    if (!dossier) {
      next(
        new HttpError(
          404,
          'COUNTRY_NOT_FOUND',
          `No intelligence dossier found for "${countryId}".`
        )
      );
      return;
    }

    sendSuccess(
      res,
      dossier,
      'Country dossier retrieved from the database.'
    );
  } catch (error) {
    next(error);
  }
}