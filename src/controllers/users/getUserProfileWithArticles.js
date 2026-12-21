import { getUserProfileWithArticlesService } from '../../services/getUserProfileWithArticlesService.js';

export const getUserProfileWithArticles = async (req, res) => {
  const { userId } = req.params;
  const page = Number(req.query.page) || 1;
  const perPage = Number(req.query.perPage) || 10;

  const data = await getUserProfileWithArticlesService({
    userId,
    page,
    perPage,
  });

  res.status(200).json({
    status: 200,
    message: 'User profile with articles fetched successfully',
    data,
  });
};
