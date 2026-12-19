import mongoose from 'mongoose';
import { createError } from '../utils/createError.js';

export const validateRecommendedQuery = (req, res, next) => {
  const { category, articleId } = req.query;

  if (category === undefined && articleId === undefined) {
    throw createError(400, 'Either category or articleId is required');
  }
  if (
    category !== undefined &&
    (typeof category !== 'string' || !mongoose.isValidObjectId(category))
  ) {
    throw createError(400, 'Invalid category id');
  }
  if (
    articleId !== undefined &&
    (typeof articleId !== 'string' || !mongoose.isValidObjectId(articleId))
  ) {
    throw createError(400, 'Invalid article id');
  }

  const page = Number(req.query.page ?? 1);
  const perPage = Number(req.query.perPage ?? 3);

  if (Array.isArray(req.query.page) || !Number.isInteger(page) || page < 1) {
    throw createError(400, 'Page must be an integer greater than 0');
  }
  if (
    Array.isArray(req.query.perPage) ||
    !Number.isInteger(perPage) ||
    perPage < 1 ||
    perPage > 10
  ) {
    throw createError(400, 'perPage must be an integer between 1 and 10');
  }
  res.locals.recommendedQuery = { category, articleId, page, perPage };

  next();
};
