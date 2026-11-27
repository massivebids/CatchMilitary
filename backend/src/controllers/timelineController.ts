import type { Request, Response } from 'express';
import { getTimelineData } from '../services/timelineService';
import type { SectorId, TemporalWindowId } from '../types';
import { sendSuccess } from '../utils/apiResponse';

export function handleGetTimeline(req: Request, res: Response): void {
  const position =
    typeof req.query.position === 'string' && req.query.position.length > 0
      ? Number(req.query.position)
      : undefined;
  const sector = typeof req.query.sector === 'string' ? (req.query.sector as SectorId) : undefined;
  const timeWindow =
    typeof req.query.window === 'string' ? (req.query.window as TemporalWindowId) : undefined;

  const payload = getTimelineData({ position, sector, window: timeWindow });
  sendSuccess(res, payload, 'Demonstration 24-hour global telemetry timeline.');
}
