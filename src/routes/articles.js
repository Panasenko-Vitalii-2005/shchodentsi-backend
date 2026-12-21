import { Router } from 'express';
import { celebrate } from 'celebrate';
import { authenticate } from '../middlewares/authenticate.js';
import { uploadArticleImage } from '../middlewares/upload.js';
import { createArticleController } from '../controllers/createArticleController.js';
import { getAllArticlesSchema } from '../validation/getAllArticlesSchema.js';
import { getAllArticlesController } from '../controllers/getAllArticlesController.js';
import { validateRecommendedQuery } from '../validation/recommendedArticles.js';
import { getRecommendedArticlesController } from '../controllers/recommendedArticles.js';
import { validateArticleIdParam } from '../validation/getArticleById.js';
import { getArticleByIdController } from '../controllers/getArticleByIdController.js';

const router = Router();

router.get('/', celebrate(getAllArticlesSchema), getAllArticlesController);
router.get(
  '/recommended',
  validateRecommendedQuery,
  getRecommendedArticlesController,
);
router.get('/:articleId', validateArticleIdParam, getArticleByIdController);

router.post('/', authenticate, uploadArticleImage, createArticleController);

export default router;
