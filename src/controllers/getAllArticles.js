import { Article } from '../models/Article.js';
import { Category } from '../models/Category.js';

const createRequestError = (message) => {
  const error = new Error(message);
  error.status = 404;
  return error;
};

const getAllArticles = async (req, res) => {
  const { page = 1, perPage = 3, category = 'all', type } = req.query;

  const filter = {};

  if (category !== 'all') {
    const foundCategory = await Category.findOne({ name: category });

    if (!foundCategory) throw createRequestError('Bad request');

    filter.category = foundCategory._id;
  }

  const skip = (page - 1) * perPage;

  let totalArticles;
  let articles;

  if (type === 'popular') {
    [totalArticles, articles] = await Promise.all([
      Article.countDocuments(filter),
      Article.aggregate([
        { $match: filter },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: 'savedArticles',
            as: 'savedByUsers',
          },
        },
        {
          $addFields: {
            savesCount: { $size: '$savedByUsers' },
          },
        },
        { $sort: { savesCount: -1, createdAt: -1 } },
        { $skip: Number(skip) },
        { $limit: Number(perPage) },
        { $project: { savedByUsers: 0 } },
      ]),
    ]);
  } else {
    const articlesQuery = Article.find(filter);

    [totalArticles, articles] = await Promise.all([
      articlesQuery.clone().countDocuments(),
      articlesQuery.skip(skip).limit(perPage),
    ]);
  }

  const totalPages = Math.ceil(totalArticles / perPage);

  return res.status(200).json({
    page: Number(page),
    perPage: Number(perPage),
    totalArticles,
    totalPages,
    articles,
  });
};

export default getAllArticles;
