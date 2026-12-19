import { Router } from 'express';
import { notImplemented } from '../middlewares/notImplemented.js';
import { authenticate } from '../middlewares/authenticate.js';
import { createArticleController } from '../controllers/createArticleController.js';
import { validateArticleIdParam } from '../validation/getArticleById.js';
import { getArticleByIdController } from '../controllers/getArticleByIdController.js';

const router = Router();

router.get('/', notImplemented);
router.get('/recommended', notImplemented);
router.get('/:articleId', validateArticleIdParam, getArticleByIdController);

router.post('/', authenticate, createArticleController);

export default router;
