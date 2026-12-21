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

  const sort =
    type === 'popular' ? { savesCount: -1, createdAt: -1, _id: -1 } : { createdAt: -1, _id: -1 };

  const [totalArticles, articles] = await Promise.all([
    Article.countDocuments(filter),
    Article.aggregate([
      { $match: filter },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: 'savedArticles',
          let: { ownerId: '$ownerId' },
          pipeline: [
            {
              $match: {
                $expr: { $ne: ['$_id', '$$ownerId'] },
              },
            },
            { $project: { _id: 1 } },
          ],
          as: 'savedBy',
        },
      },
      {
        $addFields: {
          savesCount: { $size: '$savedBy' },
        },
      },
      { $sort: sort },
      { $skip: skip },
      { $limit: perPage },
      {
        $lookup: {
          from: 'users',
          localField: 'ownerId',
          foreignField: '_id',
          pipeline: [{ $project: { name: 1, avatarUrl: 1 } }],
          as: 'owner',
        },
      },
      {
        $addFields: {
          owner: { $first: '$owner' },
        },
      },
      { $project: { savedBy: 0 } },
    ]),
  ]);

  return { totalArticles, articles };
};
