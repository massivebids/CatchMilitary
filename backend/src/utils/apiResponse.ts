import type { Response } from 'express';
import type { ApiErrorResponse, ApiSuccessResponse } from '../../../shared/types/intelligence';

export function sendSuccess<T>(
  res: Response,
  data: T,
  note?: string,
  statusCode = 200,
  demoData = true
): void {
  const payload: ApiSuccessResponse<T> = {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      demoData,
      ...(note ? { note } : {}),
    },
  };

  res.status(statusCode).json(payload);
}

export function sendError(
  res: Response,
  statusCode: number,
  code: string,
  message: string,
  details?: string[]
): void {
  const payload: ApiErrorResponse = {
    success: false,
    error: {
      code,
      message,
      ...(details && details.length > 0 ? { details } : {}),
    },
  };
  res.status(statusCode).json(payload);
}
