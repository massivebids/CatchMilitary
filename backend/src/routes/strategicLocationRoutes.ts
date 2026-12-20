import { Router } from 'express';
import { handleGetStrategicLocations } from '../controllers/strategicLocationController';

const router = Router();

router.get('/', handleGetStrategicLocations);

export default router;