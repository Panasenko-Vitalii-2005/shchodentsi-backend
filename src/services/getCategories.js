import { Category } from '../models/Category.js';

export const getCategories = () => {
  return Category.find({}, { _id: 1, name: 1, slug: 1 }).sort({ name: 1, _id: 1 }).lean();
};
