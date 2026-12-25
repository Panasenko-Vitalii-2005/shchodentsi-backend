import { getCategories } from '../services/getCategories.js';

export const getCategoriesController = async (req, res) => {
  const data = await getCategories();

  return res.status(200).json({
    status: 200,
    message: 'Successfully fetched categories',
    data,
  });
};
