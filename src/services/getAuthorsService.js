import { User } from '../models/User.js';

export const getAuthorsService = async ({ page = 1, perPage = 12 }) => {
  const skip = (page - 1) * perPage;

  const [totalUsers, users] = await Promise.all([
    User.countDocuments(),
    User.aggregate([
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
      { $sort: { articlesAmount: -1, _id: 1 } },
      { $skip: skip },
      { $limit: perPage },
      { $project: { name: 1, avatarUrl: 1, articlesAmount: 1 } },
    ]),
  ]);

  const totalPages = Math.ceil(totalUsers / perPage);

  return {
    users,
    page,
    perPage,
    totalUsers,
    totalPages,
    hasNextPage: page < totalPages,
  };
};
