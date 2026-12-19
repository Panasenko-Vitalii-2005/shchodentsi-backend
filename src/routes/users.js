import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.js';
import { notImplemented } from '../middlewares/notImplemented.js';
import { getMyArticles, getSavedArticles } from '../controllers/userArticlesEvi.js';
import { validatePagination } from '../validation/userArticlesEvi.js';

const router = Router();

// Private endpoints: authentication middleware pending.
router.get('/me', notImplemented);
router.get('/me/articles', authenticate, validatePagination, getMyArticles);
router.get('/me/saved', authenticate, validatePagination, getSavedArticles);
router.post('/me/saved/:articleId', notImplemented);
router.delete('/me/saved/:articleId', notImplemented);

// Public endpoints.
router.get('/:userId', notImplemented);

export default router;
