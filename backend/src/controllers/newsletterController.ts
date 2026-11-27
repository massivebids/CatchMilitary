import type { Request, Response } from 'express';
import { subscribeDispatch } from '../services/newsletterService';
import { sendSuccess } from '../utils/apiResponse';

export function handleSubscribeNewsletter(req: Request, res: Response): void {
  const { email } = req.body as { email: string };
  const result = subscribeDispatch(email);
  const statusCode = result.status === 'subscribed' ? 201 : 200;
  sendSuccess(res, result, 'Recorded in demonstration in-memory dispatch list.', statusCode);
}
