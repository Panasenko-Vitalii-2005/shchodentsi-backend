import { Router } from 'express';
import { notImplemented } from '../middlewares/notImplemented.js';
import { validateRegisterBody } from '../validation/auth.js';
import { registerUserController } from '../controllers/auth.js';

const router = Router();

router.post('/register', validateRegisterBody, registerUserController);
router.post('/login', notImplemented);

// Private endpoints: authentication middleware pending.
router.post('/logout', notImplemented);
router.post('/refresh', notImplemented);

export default router;
