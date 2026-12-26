import { Router } from 'express';
import { getCategoriesController } from '../controllers/getCategoriesController.js';

const router = Router();

router.get('/', getCategoriesController);

export default router;
