import { Router } from 'express';
import { notImplemented } from '../middlewares/notImplemented.js';
import { celebrate } from 'celebrate';

import getAllArticlesSchema from '../validation/getAllArticlesSchema.js';
import getAllArticlesController from '../controllers/getAllArticlesController.js';

import { validateRecommendedQuery } from '../validation/recommendedArticles.js';
import { getRecommendedArticlesController } from '../controllers/recommendedArticles.js';

import { validateArticleIdParam } from '../validation/getArticleById.js';
import { getArticleByIdController } from '../controllers/getArticleByIdController.js';

const router = Router();

router.get('/', celebrate(getAllArticlesSchema), getAllArticlesController);
router.get('/recommended', validateRecommendedQuery, getRecommendedArticlesController);
router.get('/:articleId', validateArticleIdParam, getArticleByIdController);

// Private endpoint: authentication middleware pending.
router.post('/', notImplemented);

export default router;
