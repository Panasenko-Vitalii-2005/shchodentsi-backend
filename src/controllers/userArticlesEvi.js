import { Article } from '../models/Article.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

const parsePagination = (query) => {
  const page = Math.max(parseInt(query.page, 10) || DEFAULT_PAGE, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT);
  return { page, limit, skip: (page - 1) * limit };
};

const getPaginatedArticles = async (filter, query) => {
  const { page, limit, skip } = parsePagination(query);

  const [articles, total] = await Promise.all([
    Article.find(filter).sort({ date: -1, _id: -1 }).skip(skip).limit(limit),
    Article.countDocuments(filter),
  ]);

  return {
    data: articles,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

// GET /api/users/me/articles?page=1&limit=10
export const getMyArticles = async (req, res, next) => {
  try {
    const result = await getPaginatedArticles({ ownerId: req.user._id }, req.query);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

// GET /api/users/me/saved?page=1&limit=10
export const getSavedArticles = async (req, res, next) => {
  try {
    const result = await getPaginatedArticles({ _id: { $in: req.user.savedArticles } }, req.query);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};
