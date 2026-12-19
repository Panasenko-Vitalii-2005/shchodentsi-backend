import mongoose from 'mongoose';
import { Article } from '../models/Article.js';
import { createError } from '../utils/createError.js';

const { ObjectId } = mongoose.Types;

export const getRecommendedArticles = async ({ category, articleId, page, perPage }) => {
  const filter = {};

  if (articleId) {
    const current = await Article.findById(articleId).select('category').lean();
    if (!current) throw createError(404, 'Article not found');

    filter.category = current.category;
    filter._id = { $ne: current._id };
  } else {
    filter.category = new ObjectId(category);
  }

  if (category && articleId && !filter.category.equals(new ObjectId(category))) {
    throw createError(400, 'Article does not belong to this category');
  }

  const skip = (page - 1) * perPage;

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
            { $match: { $expr: { $ne: ['$_id', '$$ownerId'] } } },
            { $project: { _id: 1 } },
          ],
          as: 'savedBy',
        },
      },
      { $addFields: { savesCount: { $size: '$savedBy' } } },
      { $sort: { savesCount: -1, rate: -1, _id: -1 } },
      { $skip: skip },
      { $limit: perPage },
      {
        $lookup: {
          from: 'users',
          localField: 'ownerId',
          foreignField: '_id',
          as: 'owner',
          pipeline: [{ $project: { name: 1, avatarUrl: 1 } }],
        },
      },
      { $addFields: { owner: { $first: '$owner' } } },
      { $project: { savedBy: 0 } },
    ]),
  ]);

  const totalPages = Math.ceil(totalArticles / perPage);

  return {
    articles,
    page,
    perPage,
    totalArticles,
    totalPages,
    hasNextPage: page < totalPages,
  };
};
