import { Router } from 'express';
import { celebrate } from 'celebrate';
import { notImplemented } from '../middlewares/notImplemented.js';
import { getUserProfileWithArticles } from '../controllers/users/getUserProfileWithArticles.js';
import { getUserProfileWithArticlesSchema } from '../validation/users/getUserProfileWithArticlesValidator.js';

const router = Router();

// Private endpoints: authentication middleware pending.
router.get('/me', notImplemented);
router.get('/me/articles', notImplemented);
router.get('/me/saved', notImplemented);
router.post('/me/saved/:articleId', notImplemented);
router.delete('/me/saved/:articleId', notImplemented);

// Public endpoints.
router.get('/:userId', celebrate(getUserProfileWithArticlesSchema), getUserProfileWithArticles);

export default router;
