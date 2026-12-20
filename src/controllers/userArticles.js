import {
  getUserArticles,
  getUserSavedArticles,
} from '../services/userArticles.js';

export const getMyArticles = async (req, res, next) => {
  try {
    const data = await getUserArticles(req.user._id, res.locals.pagination);

    res.status(200).json({
      status: 200,
      message: 'User articles fetched successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getSavedArticles = async (req, res, next) => {
  try {
    const data = await getUserSavedArticles(
      req.user.savedArticles,
      res.locals.pagination,
    );

    res.status(200).json({
      status: 200,
      message: 'User saved articles fetched successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};