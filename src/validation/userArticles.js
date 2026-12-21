const DEFAULT_PAGE = 1;
const DEFAULT_PER_PAGE = 10;
const MAX_PER_PAGE = 50;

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

  const perPage = parsePositiveInteger(req.query.perPage, DEFAULT_PER_PAGE);
  if (perPage === null || perPage > MAX_PER_PAGE) {
    return next(
      createBadRequestError(
        `perPage must be an integer from 1 to ${MAX_PER_PAGE}`,
      ),
    );
  }

  res.locals.pagination = { page, perPage, skip: (page - 1) * perPage };
  next();
};