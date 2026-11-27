import { Router } from 'express';
import { sendSuccess } from '../utils/apiResponse';
import countryRoutes from './countryRoutes';
import newsletterRoutes from './newsletterRoutes';
import telemetryRoutes from './telemetryRoutes';
import timelineRoutes from './timelineRoutes';

const router = Router();

router.get('/health', (_req, res) => {
  sendSuccess(res, {
    status: 'ok',
    service: 'catchmilitary-api',
    uptimeSeconds: Math.round(process.uptime()),
    mode: 'demonstration-data',
  });
});

router.use('/countries', countryRoutes);
router.use('/timeline', timelineRoutes);
router.use('/newsletter', newsletterRoutes);
router.use('/', telemetryRoutes);

export default router;
