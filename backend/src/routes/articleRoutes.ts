
import { Router } from 'express';
import {
  handleApproveArticle,
  handleClassifyArticle,
  handleGetArticle,
  handleListArticles,
  handleListCategories,
  handleListSources,
  handleRejectArticle,
} from '../controllers/articleController';
import { validateArticleQuery } from '../middleware/validateRequest';

const router = Router();

router.get('/categories', handleListCategories);
router.get('/sources', handleListSources);

router.get('/', validateArticleQuery, handleListArticles);

router.patch('/:id/approve', handleApproveArticle);
router.patch('/:id/reject', handleRejectArticle);
router.patch('/:id/classify', handleClassifyArticle);

router.get('/:id', handleGetArticle);

export default router;