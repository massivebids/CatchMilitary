
import { Router } from 'express';
import { sendSuccess } from '../utils/apiResponse';

import articleRoutes from './articleRoutes';
import countryRoutes from './countryRoutes';
import newsletterRoutes from './newsletterRoutes';
import strategicLocationRoutes from './strategicLocationRoutes';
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

router.use('/articles', articleRoutes);
router.use('/countries', countryRoutes);
router.use('/timeline', timelineRoutes);
router.use('/strategic-locations', strategicLocationRoutes);
router.use('/newsletter', newsletterRoutes);
router.use('/', telemetryRoutes);

export default router;
