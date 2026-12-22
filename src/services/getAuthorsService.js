import { User } from '../models/User.js';

export const getAuthorsService = async ({ page = 1, perPage = 12 }) => {
  const skip = (page - 1) * perPage;

  const [result] = await User.aggregate([
    {
      $lookup: {
        from: 'articles',
        localField: '_id',
        foreignField: 'ownerId',
        pipeline: [{ $project: { _id: 1 } }],
        as: 'articles',
      },
    },
    { $addFields: { articlesAmount: { $size: '$articles' } } },
    { $match: { articlesAmount: { $gt: 0 } } },
    {
      $facet: {
        users: [
          { $sort: { articlesAmount: -1, _id: 1 } },
          { $skip: skip },
          { $limit: perPage },
          { $project: { name: 1, avatarUrl: 1, articlesAmount: 1 } },
        ],
        total: [{ $count: 'count' }],
      },
    },
  ]);

  const totalUsers = result.total[0]?.count ?? 0;
  const totalPages = Math.ceil(totalUsers / perPage);

  return {
    users: result.users,
    page,
    perPage,
    totalUsers,
    totalPages,
    hasNextPage: page < totalPages,
  };
};
