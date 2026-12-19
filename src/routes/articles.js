import { Router } from 'express';
import { notImplemented } from '../middlewares/notImplemented.js';
import { celebrate } from 'celebrate';
import getAllArticlesController from '../controllers/getAllArticlesController.js';
import getAllArticlesSchema from '../validation/getAllArticlesSchema.js';

const router = Router();

router.get('/', celebrate(getAllArticlesSchema), getAllArticlesController);
router.get('/recommended', notImplemented);
router.get('/:articleId', notImplemented);

// Private endpoint: authentication middleware pending.
router.post('/', notImplemented);

export default router;
