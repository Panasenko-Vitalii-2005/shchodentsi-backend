import { getAllArticles } from '../services/getAllArticles.js';

const getAllArticlesController = async (req, res) => {
  const { page = 1, perPage = 3, categoryId = 'all', type } = req.query;

  const { totalArticles, articles } = await getAllArticles({
    page,
    perPage,
    categoryId,
    type,
  });

  const totalPages = Math.ceil(totalArticles / perPage);

  return res.status(200).json({
    status: 200,
    message: 'Successfully fetched articles',
    data: {
      page: Number(page),
      perPage: Number(perPage),
      totalArticles,
      totalPages,
      articles,
    },
  });
};

export default getAllArticlesController;
