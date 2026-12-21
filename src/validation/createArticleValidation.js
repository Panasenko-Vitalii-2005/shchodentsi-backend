import validator from 'validator';

export const validateCreateArticle = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return ['Request body is required'];
  }

  const errors = [];

  if (
    typeof body.title !== 'string' ||
    body.title.trim().length < 2 ||
    body.title.trim().length > 40
  ) {
    errors.push('Title must be between 2 and 40 characters');
  }

  if (
    typeof body.article !== 'string' ||
    body.article.trim().length < 12 ||
    body.article.trim().length > 3000
  ) {
    errors.push('Article text must be between 12 and 3000 characters');
  }

  if (typeof body.category !== 'string' || !validator.isMongoId(body.category)) {
    errors.push('Category must be a valid ObjectId');
  }

  return errors;
};
