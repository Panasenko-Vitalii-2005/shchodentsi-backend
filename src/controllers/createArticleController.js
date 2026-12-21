import { Category } from '../models/Category.js';
import { createArticle } from '../services/article.js';
import { validateCreateArticle } from '../validation/createArticleValidation.js';
import { saveFileToCloudinary, deleteFileFromCloudinary } from '../utils/saveFileToCloudinary.js';

const createHttpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

export const createArticleController = async (req, res) => {
  if (!req.file) {
    throw createHttpError(400, 'Article image is required');
  }

  const errors = validateCreateArticle(req.body);
  if (errors.length > 0) {
    throw createHttpError(400, errors.join(', '));
  }

  const existingCategory = await Category.findById(req.body.category);
  if (!existingCategory) {
    throw createHttpError(404, 'Category not found');
  }

  const uploadResult = await saveFileToCloudinary(req.file);

  let newArticle;
  try {
    newArticle = await createArticle({
      title: req.body.title.trim(),
      article: req.body.article.trim(),
      category: req.body.category,
      img: uploadResult.secure_url,
      ownerId: req.user._id,
    });
  } catch (error) {
    await deleteFileFromCloudinary(uploadResult.public_id).catch(() => {});
    throw error;
  }

  res.status(201).json({
    status: 201,
    message: 'Successfully created an article!',
    data: newArticle,
  });
};
