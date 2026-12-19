import { Article } from '../models/Article.js';
import { Category } from '../models/Category.js';
import { createError } from '../utils/createError.js';

// const createRequestError = (message) => {
//   const error = new Error(message);
//   error.status = 400;
//   return error;
// };

export const getAllArticles = async ({ page, perPage, categoryId, type }) => {
  const filter = {};

  if (categoryId !== 'all') {
    const foundCategory = await Category.findOne({ _id: categoryId });

    if (!foundCategory) throw createError(400, 'Bad request');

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
        { $sort: { savesCount: -1, createdAt: -1, _id: -1 } },
        { $skip: Number(skip) },
        { $limit: Number(perPage) },
        { $project: { savedByUsers: 0 } },
      ]),
    ]);
  } else {
    const articlesQuery = Article.find(filter).sort({ createdAt: -1, _id: -1 });

    [totalArticles, articles] = await Promise.all([
      articlesQuery.clone().countDocuments(),
      articlesQuery.skip(skip).limit(perPage),
    ]);
  }

  return { totalArticles, articles };
};
