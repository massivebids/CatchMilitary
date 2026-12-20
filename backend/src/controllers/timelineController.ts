
import type { NextFunction, Request, Response } from 'express';
import { getTimelineData } from '../services/timelineService';
import type { SectorId, TemporalWindowId } from '../types';
import { sendSuccess } from '../utils/apiResponse';

export async function handleGetTimeline(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const position =
      typeof req.query.position === 'string' &&
      req.query.position.length > 0
        ? Number(req.query.position)
        : undefined;

    const sector =
      typeof req.query.sector === 'string'
        ? (req.query.sector as SectorId)
        : undefined;

    const timeWindow =
      typeof req.query.window === 'string'
        ? (req.query.window as TemporalWindowId)
        : undefined;

    const payload = await getTimelineData({
      position,
      sector,
      window: timeWindow,
    });

    sendSuccess(
      res,
      payload,
      'Timeline markers and events retrieved from the database.'
    );
  } catch (error) {
    next(error);
  }
}

