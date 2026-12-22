import { getAuthorsService } from '../../services/getAuthorsService.js';

export const getAuthors = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const perPage = Number(req.query.perPage) || 12;

  const data = await getAuthorsService({ page, perPage });

  res.status(200).json({
    status: 200,
    message: 'Authors fetched successfully',
    data,
  });
};
