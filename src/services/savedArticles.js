import { User } from '../models/User.js';

export const addSavedArticle = async (userId, articleId) => {
  return User.findByIdAndUpdate(
    userId,
    {
      $addToSet: {
        savedArticles: articleId,
      },
    },
    {
      returnDocument: 'after',
    },
  );
};

export const removeSavedArticle = async (userId, articleId) => {
  return User.findByIdAndUpdate(
    userId,
    {
      $pull: {
        savedArticles: articleId,
      },
    },
    {
      returnDocument: 'after',
    },
  );
};
