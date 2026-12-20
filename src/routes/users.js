import { Router } from 'express';
import { celebrate } from 'celebrate';
import { notImplemented } from '../middlewares/notImplemented.js';
import { getUserProfileWithArticles } from '../controllers/users/getUserProfileWithArticles.js';
import { getUserProfileWithArticlesSchema } from '../validation/users/getUserProfileWithArticlesValidator.js';
import { getCurrentUserController } from '../controllers/getCurrentUserController.js';
import { authenticate } from '../middlewares/authenticate.js';
import {
  addSavedArticleController,
  removeSavedArticleController,
} from '../controllers/savedArticles.js';

const router = Router();

router.get('/me', authenticate, getCurrentUserController);

// Remaining private endpoints: implementation pending.
router.get('/me/articles', notImplemented);
router.get('/me/saved', notImplemented);
router.post('/me/saved/:articleId', authenticate, addSavedArticleController);
router.delete('/me/saved/:articleId', authenticate, removeSavedArticleController);

// Public endpoints.
router.get('/:userId', celebrate(getUserProfileWithArticlesSchema), getUserProfileWithArticles);

export default router;
