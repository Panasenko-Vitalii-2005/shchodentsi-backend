import { Router } from 'express';
import { notImplemented } from '../middlewares/notImplemented.js';
import { celebrate } from 'celebrate';
import getAllArticles from '../controllers/getAllArticles.js';
import getAllArticlesSchema from '../validation/getAllArticlesSchema.js';

const router = Router();

router.get('/', celebrate(getAllArticlesSchema), getAllArticles);
router.get('/recommended', notImplemented);
router.get('/:articleId', notImplemented);

// Private endpoint: authentication middleware pending.
router.post('/', notImplemented);

export default router;
