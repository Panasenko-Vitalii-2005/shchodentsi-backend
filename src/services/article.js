import { Article } from '../models/Article.js';

export const createArticle = async (payload) => {
  return await Article.create(payload);
};
