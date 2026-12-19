import { User } from '../models/User.js';
import { Article } from '../models/Article.js';

export const getUserProfileWithArticlesService = async ({ userId, page = 1, perPage = 10 }) => {
  const user = await User.findById(userId).select('name avatarUrl createdAt');

  if (!user) {
    const error = new Error('User not found');
    error.status = 404;
    throw error;
  }

  const skip = (page - 1) * perPage;

  const articleQuery = Article.find({ ownerId: userId }).sort({
    date: -1,
    createdAt: -1,
  });

  const [totalArticles, articles] = await Promise.all([
    articleQuery.clone().countDocuments(),
    articleQuery.skip(skip).limit(perPage),
  ]);

  const totalPages = Math.ceil(totalArticles / perPage);

  return {
    user,
    page,
    perPage,
    totalArticles,
    totalPages,
    articles,
  };
};
