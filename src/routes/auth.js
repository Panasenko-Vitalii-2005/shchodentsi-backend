import { Router } from 'express';
import { loginController } from '../controllers/loginController.js';
import { notImplemented } from '../middlewares/notImplemented.js';
import { validateRegisterBody } from '../validation/auth.js';
import { registerUserController } from '../controllers/auth.js';

const router = Router();

router.post('/login', loginController);
router.post('/register', validateRegisterBody, registerUserController);

// Private endpoints: authentication middleware pending.
router.post('/logout', notImplemented);
router.post('/refresh', notImplemented);

export default router;
