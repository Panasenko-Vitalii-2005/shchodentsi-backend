import { Router } from 'express';
import authRouter from './auth.js';
import usersRouter from './users.js';
import articlesRouter from './articles.js';
import categoriesRouter from './categories.js';

const router = Router();

router.use('/auth', authRouter);
router.use('/users', usersRouter);
router.use('/articles', articlesRouter);
router.use('/categories', categoriesRouter);

export default router;
