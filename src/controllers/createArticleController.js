import { Category } from '../models/Category.js';
import { createArticle } from '../services/article.js';
import { validateCreateArticle } from '../validation/createArticleValidation.js';

const createHttpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

export const createArticleController = async (req, res) => {
  const errors = validateCreateArticle(req.body);
  if (errors.length > 0) {
    throw createHttpError(400, errors.join(', '));
  }

  const existingCategory = await Category.findById(req.body.category);
  if (!existingCategory) {
    throw createHttpError(404, 'Category not found');
  }

  const articleData = {
    title: req.body.title.trim(),
    article: req.body.article.trim(),
    category: req.body.category,
    rate: Number(req.body.rate),
    ownerId: req.user._id,
  };

  if (req.body.img && req.body.img.trim() !== '') {
    articleData.img = req.body.img.trim();
  }

  const newArticle = await createArticle(articleData);

  res.status(201).json({
    status: 201,
    message: 'Successfully created an article!',
    data: newArticle,
  });
};
