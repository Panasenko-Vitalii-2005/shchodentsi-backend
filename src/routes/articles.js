import { Router } from 'express';
import { notImplemented } from '../middlewares/notImplemented.js';
import { authenticate } from '../middlewares/authenticate.js';
import { createArticleController } from '../controllers/createArticleController.js';

const router = Router();

router.get('/', notImplemented);
router.get('/recommended', notImplemented);
router.get('/:articleId', notImplemented);

router.post('/', authenticate, createArticleController);

export default router;
