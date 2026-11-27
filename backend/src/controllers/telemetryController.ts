import type { Request, Response } from 'express';
import { getGlobeData, getTelemetryOverview } from '../services/telemetryService';
import type { SectorId } from '../types';
import { sendSuccess } from '../utils/apiResponse';

export function handleGetTelemetry(_req: Request, res: Response): void {
  const overview = getTelemetryOverview();
  sendSuccess(res, overview, 'Static demonstration telemetry figures from the Stitch prototype.');
}

export function handleGetGlobeLocations(req: Request, res: Response): void {
  const sector = typeof req.query.sector === 'string' ? (req.query.sector as SectorId) : undefined;
  const globeData = getGlobeData(sector);
  sendSuccess(res, globeData, 'Globe markers, hotspots, chokepoints, and camera presets.');
}
