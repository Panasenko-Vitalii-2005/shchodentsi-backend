import { Router } from 'express';
import { notImplemented } from '../middlewares/notImplemented.js';
import { authenticate } from '../middlewares/authenticate.js';
import {
  addSavedArticleController,
  removeSavedArticleController,
} from '../controllers/savedArticles.js';

const router = Router();

// Private endpoints: authentication middleware pending.
router.get('/me', notImplemented);
router.get('/me/articles', notImplemented);
router.get('/me/saved', notImplemented);
router.post('/me/saved/:articleId', authenticate, addSavedArticleController);
router.delete('/me/saved/:articleId', authenticate, removeSavedArticleController);

// Public endpoints.
router.get('/:userId', notImplemented);

export default router;
