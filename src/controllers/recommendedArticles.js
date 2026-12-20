import { getRecommendedArticles } from '../services/recommendedArticles.js';

export const getRecommendedArticlesController = async (_req, res) => {
  const data = await getRecommendedArticles(res.locals.recommendedQuery);

  res.status(200).json({
    status: 200,
    message: 'Successfully found recommended articles',
    data,
  });
};
