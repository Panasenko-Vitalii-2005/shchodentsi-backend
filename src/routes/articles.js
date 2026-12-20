import { Router } from 'express';
import { notImplemented } from '../middlewares/notImplemented.js';
import { validateArticleIdParam } from '../validation/getArticleById.js';
import { getArticleByIdController } from '../controllers/getArticleByIdController.js';
import { validateRecommendedQuery } from '../validation/recommendedArticles.js';
import { getRecommendedArticlesController } from '../controllers/recommendedArticles.js';

const router = Router();

router.get('/', notImplemented);
router.get('/recommended', validateRecommendedQuery, getRecommendedArticlesController);
router.get('/:articleId', validateArticleIdParam, getArticleByIdController);

// Private endpoint: authentication middleware pending.
router.post('/', notImplemented);

export default router;
