import { Router } from 'express';
import { getCurrentUserController } from '../controllers/getCurrentUserController.js';
import { authenticate } from '../middlewares/authenticate.js';
import { notImplemented } from '../middlewares/notImplemented.js';

const router = Router();

router.get('/me', authenticate, getCurrentUserController);

// Remaining private endpoints: implementation pending.
router.get('/me/articles', notImplemented);
router.get('/me/saved', notImplemented);
router.post('/me/saved/:articleId', notImplemented);
router.delete('/me/saved/:articleId', notImplemented);

// Public endpoints.
router.get('/:userId', notImplemented);

export default router;
