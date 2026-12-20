import { Article } from '../models/Article.js';
import { Category } from '../models/Category.js';
import { createError } from '../utils/createError.js';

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
            let: {
              articleId: '$_id',
              articleOwnerId: '$ownerId',
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $in: ['$$articleId', '$savedArticles'] },
                      { $ne: ['$_id', '$$articleOwnerId'] },
                    ],
                  },
                },
              },
            ],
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
