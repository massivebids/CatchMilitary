import { Router } from 'express';
import { handleSubscribeNewsletter } from '../controllers/newsletterController';
import { validateNewsletterBody } from '../middleware/validateRequest';

const router = Router();

router.post('/subscribe', validateNewsletterBody, handleSubscribeNewsletter);

export default router;
