import { Router } from 'express';
import { getCurrentUserController } from '../controllers/getCurrentUserController.js';
import { authenticate } from '../middlewares/authenticate.js';
import { notImplemented } from '../middlewares/notImplemented.js';
import {
  addSavedArticleController,
  removeSavedArticleController,
} from '../controllers/savedArticles.js';
import { getMyArticles, getSavedArticles } from '../controllers/userArticles.js';
import { validatePagination } from '../validation/userArticles.js';

const router = Router();

router.get('/me', authenticate, getCurrentUserController);
router.get('/me/articles', authenticate, validatePagination, getMyArticles);
router.get('/me/saved', authenticate, validatePagination, getSavedArticles);
router.post('/me/saved/:articleId', authenticate, addSavedArticleController);
router.delete('/me/saved/:articleId', authenticate, removeSavedArticleController);

// Public endpoints.
router.get('/:userId', notImplemented);

export default router;
