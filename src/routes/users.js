import { Router } from 'express';
import { celebrate } from 'celebrate';
import { notImplemented } from '../middlewares/notImplemented.js';
import { getUserProfileWithArticles } from '../controllers/users/getUserProfileWithArticles.js';
import { getUserProfileWithArticlesSchema } from '../validation/users/getUserProfileWithArticlesValidator.js';
import { getAuthors } from '../controllers/users/getAuthors.js';
import { getAuthorsSchema } from '../validation/users/getAuthorsValidator.js';
import { getCurrentUserController } from '../controllers/getCurrentUserController.js';
import { authenticate } from '../middlewares/authenticate.js';
import {
  addSavedArticleController,
  removeSavedArticleController,
} from '../controllers/savedArticles.js';
import { getMyArticles, getSavedArticles } from '../controllers/userArticles.js';
import { validatePagination } from '../validation/userArticles.js';

const router = Router();

router.get('/', celebrate(getAuthorsSchema), getAuthors);
router.get('/me', authenticate, getCurrentUserController);
router.get('/me/articles', authenticate, validatePagination, getMyArticles);
router.get('/me/saved', authenticate, validatePagination, getSavedArticles);
router.post('/me/saved/:articleId', authenticate, addSavedArticleController);
router.delete('/me/saved/:articleId', authenticate, removeSavedArticleController);

// Public endpoints.
router.get('/:userId', celebrate(getUserProfileWithArticlesSchema), getUserProfileWithArticles);

export default router;
