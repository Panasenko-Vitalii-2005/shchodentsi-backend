import { Joi, Segments } from 'celebrate';

const getAllArticlesSchema = {
  [Segments.QUERY]: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    perPage: Joi.number().integer().min(2).max(10).default(3),
    category: Joi.string().trim().default('all'),
    type: Joi.string().trim().valid('populate'),
  }),
};

export default getAllArticlesSchema;
