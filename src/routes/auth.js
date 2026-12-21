import { Router } from 'express';
import { loginController } from '../controllers/loginController.js';
import { notImplemented } from '../middlewares/notImplemented.js';
import { authenticate } from '../middlewares/authenticate.js';

import { validateRegisterBody } from '../validation/auth.js';
import { registerUserController } from '../controllers/auth.js';

import {
  logoutController,
  refreshController,
} from '../controllers/sessionController.js';

const router = Router();

router.post('/login', loginController);
router.post('/register', validateRegisterBody, registerUserController);

router.post('/logout', authenticate, logoutController);
router.post('/refresh', refreshController);

export default router;