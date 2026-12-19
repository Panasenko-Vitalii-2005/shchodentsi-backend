import { User } from '../../models/User.js';
import { Article } from '../../models/Article.js';
import createHttpError from 'http-errors';

export const getUserProfileWithArticles = async (req, res) => {
  const { userId } = req.params;
  const { page = 1, perPage = 10 } = req.query;

  const user = await User.findById(userId).select('name avatarUrl createdAt');

  if (!user) {
    throw createHttpError(404, 'User not found');
  }

  const skip = (page - 1) * perPage;

  const articleQuery = Article.find({ ownerId: userId }).sort({ date: -1, createdAt: -1 });

  const [totalArticles, articles] = await Promise.all([
    articleQuery.clone().countDocuments(),
    articleQuery.skip(skip).limit(perPage),
  ]);

  const totalPages = Math.ceil(totalArticles / perPage);

  res.status(200).json({
    user,
    page,
    perPage,
    totalArticles,
    totalPages,
    articles,
  });
};
