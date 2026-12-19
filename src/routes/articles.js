import { Router } from 'express';
import { notImplemented } from '../middlewares/notImplemented.js';
import { validateArticleIdParam } from '../validation/getArticleById.js';
import { getArticleByIdController } from '../controllers/getArticleByIdController.js';

const router = Router();

router.get('/', notImplemented);
router.get('/recommended', notImplemented);
router.get('/:articleId', validateArticleIdParam, getArticleByIdController);

// Private endpoint: authentication middleware pending.
router.post('/', notImplemented);

export default router;
