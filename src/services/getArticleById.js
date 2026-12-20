import { Article } from '../models/Article.js';

export const getArticleById = async (articleId) => {
  return Article.findById(articleId)
    .populate('category', 'name slug')
    .populate('ownerId', 'name avatarUrl');
};