import { Router } from 'express';
import { handleGetTimeline } from '../controllers/timelineController';
import { validateFilterQuery } from '../middleware/validateRequest';

const router = Router();

router.get('/', validateFilterQuery, handleGetTimeline);

export default router;
