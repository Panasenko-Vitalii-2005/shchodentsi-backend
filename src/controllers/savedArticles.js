import mongoose from 'mongoose';
import { Article } from '../models/Article.js';
import { addSavedArticle, removeSavedArticle } from '../services/savedArticles.js';

const checkArticle = async (articleId) => {
  if (!mongoose.isValidObjectId(articleId)) {
    const error = new Error('Invalid article id');
    error.status = 400;
    throw error;
  }

  const article = await Article.findById(articleId);

  if (!article) {
    const error = new Error('Article not found');
    error.status = 404;
    throw error;
  }
};

export const addSavedArticleController = async (req, res) => {
  const userId = req.user._id;
  const { articleId } = req.params;

  await checkArticle(articleId);

  const user = await addSavedArticle(userId, articleId);

  res.status(200).json({
    status: 200,
    message: 'Article added to saved',
    data: {
      savedArticles: user.savedArticles,
    },
  });
};

export const removeSavedArticleController = async (req, res) => {
  const userId = req.user._id;
  const { articleId } = req.params;

  await checkArticle(articleId);

  const user = await removeSavedArticle(userId, articleId);

  res.status(200).json({
    status: 200,
    message: 'Article removed from saved',
    data: {
      savedArticles: user.savedArticles,
    },
  });
};
