import { Router } from 'express';
import { notImplemented } from '../middlewares/notImplemented.js';

const router = Router();

// Private endpoints: authentication middleware pending.
router.get('/me', notImplemented);
router.get('/me/articles', notImplemented);
router.get('/me/saved', notImplemented);
router.post('/me/saved/:articleId', notImplemented);
router.delete('/me/saved/:articleId', notImplemented);

// Public endpoints.
router.get('/:userId', notImplemented);

export default router;
