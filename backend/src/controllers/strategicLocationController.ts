import type { NextFunction, Request, Response } from 'express';
import {
  getStrategicLocations,
} from '../services/strategicLocationService';
import type {
  StrategicLocationType,
  LocationVerificationStatus,
} from '../types';
import { sendSuccess } from '../utils/apiResponse';

export async function handleGetStrategicLocations(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const type =
      typeof req.query.type === 'string'
        ? (req.query.type as StrategicLocationType)
        : undefined;

    const sector =
      typeof req.query.sector === 'string'
        ? req.query.sector
        : undefined;

    const entityId =
      typeof req.query.entityId === 'string'
        ? req.query.entityId
        : undefined;

    const verificationStatus =
      typeof req.query.verificationStatus === 'string'
        ? (req.query.verificationStatus as LocationVerificationStatus)
        : undefined;

    const locations = await getStrategicLocations({
      type,
      sector,
      entityId,
      verificationStatus,
    });

    sendSuccess(
      res,
      locations,
      'Strategic locations retrieved from the database.'
    );
  } catch (error) {
    next(error);
  }
}