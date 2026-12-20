const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

const createBadRequestError = (message) => {
  const error = new Error(message);
  error.status = 400;
  return error;
};

const parsePositiveInteger = (value, defaultValue) => {
  if (value === undefined) return defaultValue;
  if (typeof value !== 'string' || !/^[1-9]\d{0,8}$/.test(value)) return null;
  return Number(value);
};

export const validatePagination = (req, res, next) => {
  const page = parsePositiveInteger(req.query.page, DEFAULT_PAGE);
  if (page === null) {
    return next(createBadRequestError('page must be a positive integer'));
  }

  const limit = parsePositiveInteger(req.query.limit, DEFAULT_LIMIT);
  if (limit === null || limit > MAX_LIMIT) {
    return next(
      createBadRequestError(`limit must be an integer from 1 to ${MAX_LIMIT}`),
    );
  }

  res.locals.pagination = { page, limit, skip: (page - 1) * limit };
  next();
};