import { getArticleById } from '../services/getArticleById.js';
import { createError } from '../utils/createError.js';

export const getArticleByIdController = async (req, res) => {
  const { articleId } = req.params;

  const article = await getArticleById(articleId);

  if (!article) {
    throw createError(404, 'Article not found');
  }

  res.status(200).json({
    status: 200,
    message: 'Successfully fetched article',
    data: article,
  });
};