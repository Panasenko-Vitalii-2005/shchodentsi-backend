import { Article } from '../models/Article.js';

const getPaginatedArticles = async (filter, { page, perPage, skip }) => {
  const [items, total] = await Promise.all([
    Article.find(filter).sort({ date: -1, _id: -1 }).skip(skip).limit(perPage),
    Article.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      perPage,
      total,
      totalPages: Math.ceil(total / perPage),
    },
  };
};

export const getUserArticles = (userId, pagination) =>
  getPaginatedArticles({ ownerId: userId }, pagination);

export const getUserSavedArticles = (savedArticleIds, pagination) =>
  getPaginatedArticles({ _id: { $in: savedArticleIds } }, pagination);