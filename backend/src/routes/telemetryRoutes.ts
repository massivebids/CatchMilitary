import { Router } from 'express';
import { handleGetGlobeLocations, handleGetTelemetry } from '../controllers/telemetryController';
import { validateFilterQuery } from '../middleware/validateRequest';

const router = Router();

router.get('/telemetry', handleGetTelemetry);
router.get('/globe/locations', validateFilterQuery, handleGetGlobeLocations);

export default router;
