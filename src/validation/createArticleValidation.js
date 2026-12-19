import validator from 'validator';

export const validateCreateArticle = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return ['Request body is required'];
  }

  const errors = [];

  if (
    typeof body.title !== 'string' ||
    body.title.trim().length < 3 ||
    body.title.trim().length > 250
  ) {
    errors.push('Title must be between 3 and 250 characters');
  }

  if (
    typeof body.article !== 'string' ||
    body.article.trim().length < 10 ||
    body.article.trim().length > 3000
  ) {
    errors.push('Article text must be between 10 and 3000 characters');
  }

  if (typeof body.category !== 'string' || !validator.isMongoId(body.category)) {
    errors.push('Category must be a valid ObjectId');
  }

  const isValidNumber =
    typeof body.rate === 'number' && !Number.isNaN(body.rate) && Number.isFinite(body.rate);

  const isValidNumericString =
    typeof body.rate === 'string' && body.rate.trim() !== '' && !Number.isNaN(Number(body.rate));

  const parsedRate = isValidNumber || isValidNumericString ? Number(body.rate) : NaN;

  if (Number.isNaN(parsedRate) || parsedRate < 1 || parsedRate > 10) {
    errors.push('Rate must be a number between 1 and 10');
  }

  if (
    body.img !== undefined &&
    body.img !== '' &&
    (typeof body.img !== 'string' || !validator.isURL(body.img))
  ) {
    errors.push('Image must be a valid URL');
  }

  return errors;
};
