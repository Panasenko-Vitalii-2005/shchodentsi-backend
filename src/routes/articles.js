import { Router } from 'express';
import { notImplemented } from '../middlewares/notImplemented.js';
import { authenticate } from '../middlewares/authenticate.js';
import { uploadArticleImage } from '../middlewares/upload.js';
import { createArticleController } from '../controllers/createArticleController.js';
import { validateArticleIdParam } from '../validation/getArticleById.js';
import { getArticleByIdController } from '../controllers/getArticleByIdController.js';
import { validateRecommendedQuery } from '../validation/recommendedArticles.js';
import { getRecommendedArticlesController } from '../controllers/recommendedArticles.js';

const router = Router();

router.get('/', notImplemented);
router.get('/recommended', validateRecommendedQuery, getRecommendedArticlesController);
router.get('/:articleId', validateArticleIdParam, getArticleByIdController);

router.post('/', authenticate, uploadArticleImage, createArticleController);

export default router;
