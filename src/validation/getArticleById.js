import mongoose from 'mongoose';
import { createError } from '../utils/createError.js';

export const validateArticleIdParam = (req, _res, next) => {
  const { articleId } = req.params;

  if (!mongoose.isValidObjectId(articleId)) {
    throw createError(400, 'Invalid article id');
  }

  next();
};