
import type { NextFunction, Request, Response } from 'express';
import {
  getGlobeData,
  getTelemetryOverview,
} from '../services/telemetryService';
import type { SectorId } from '../types';
import { sendSuccess } from '../utils/apiResponse';

export function handleGetTelemetry(
  _req: Request,
  res: Response
): void {
  const overview = getTelemetryOverview();

  sendSuccess(
    res,
    overview,
    'Static demonstration telemetry figures from the Stitch prototype.'
  );
}

export async function handleGetGlobeLocations(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const sector =
      typeof req.query.sector === 'string'
        ? (req.query.sector as SectorId)
        : undefined;

    const globeData = await getGlobeData(sector);

    sendSuccess(
      res,
      globeData,
      'Globe markers and chokepoints retrieved from the database; hotspots and presets are static configuration.'
    );
  } catch (error) {
    next(error);
  }
}
