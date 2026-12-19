import { Router } from 'express';
import { notImplemented } from '../middlewares/notImplemented.js';
import { validateArticleIdParam } from '../validation/getArticleById.js';
import { getArticleByIdController } from '../controllers/getArticleByIdController.js';
import { celebrate } from 'celebrate';
import getAllArticlesSchema from '../validation/getAllArticlesSchema.js';
import getAllArticlesController from '../controllers/getAllArticlesController.js';

const router = Router();

router.get('/', celebrate(getAllArticlesSchema), getAllArticlesController);
router.get('/recommended', notImplemented);
router.get('/:articleId', validateArticleIdParam, getArticleByIdController);

// Private endpoint: authentication middleware pending.
router.post('/', notImplemented);

export default router;
