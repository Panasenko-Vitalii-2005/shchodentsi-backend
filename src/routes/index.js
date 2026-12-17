import { Router } from 'express';
import authRouter from './auth.js';
import usersRouter from './users.js';
import articlesRouter from './articles.js';

const router = Router();

router.use('/auth', authRouter);
router.use('/users', usersRouter);
router.use('/articles', articlesRouter);

export default router;
