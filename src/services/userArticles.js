import { Article } from '../models/Article.js';

const getPaginatedArticles = async (filter, { page, limit, skip }) => {
  const [items, total] = await Promise.all([
    Article.find(filter).sort({ date: -1, _id: -1 }).skip(skip).limit(limit),
    Article.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const getUserArticles = (userId, pagination) =>
  getPaginatedArticles({ ownerId: userId }, pagination);

export const getUserSavedArticles = (savedArticleIds, pagination) =>
  getPaginatedArticles({ _id: { $in: savedArticleIds } }, pagination);