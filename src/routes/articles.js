import { Router } from 'express';
import { notImplemented } from '../middlewares/notImplemented.js';

const router = Router();

router.get('/', notImplemented);
router.get('/recommended', notImplemented);
router.get('/:articleId', notImplemented);

// Private endpoint: authentication middleware pending.
router.post('/', notImplemented);

export default router;
