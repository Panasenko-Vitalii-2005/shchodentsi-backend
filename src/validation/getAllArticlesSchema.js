import { Joi, Segments } from 'celebrate';
import { isValidObjectId } from 'mongoose';

const objectIdValidator = (value, helpers) => {
  return value === 'all' || isValidObjectId(value) ? value : helpers.message('Invalid id format');
};

const getAllArticlesSchema = {
  [Segments.QUERY]: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    perPage: Joi.number().integer().min(2).max(10).default(3),
    categoryId: Joi.string().trim().custom(objectIdValidator).default('all'),
    type: Joi.string().trim().valid('popular'),
  }),
};

export default getAllArticlesSchema;
