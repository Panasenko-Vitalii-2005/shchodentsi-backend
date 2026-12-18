import { Router } from 'express';
import { loginController } from '../controllers/loginController.js';
import { notImplemented } from '../middlewares/notImplemented.js';

const router = Router();

router.post('/register', notImplemented);
router.post('/login', loginController);

// Private endpoints: authentication middleware pending.
router.post('/logout', notImplemented);
router.post('/refresh', notImplemented);

export default router;
