const MAX_LIMIT = 50;

const createBadRequestError = (message) => {
  const error = new Error(message);
  error.status = 400;
  return error;
};

const isPositiveInteger = (value) => /^[1-9]\d*$/.test(value);

export const validatePagination = (req, _res, next) => {
  const { page, limit } = req.query;

  if (page !== undefined && !isPositiveInteger(page)) {
    return next(createBadRequestError('page must be a positive integer'));
  }

  if (limit !== undefined && (!isPositiveInteger(limit) || Number(limit) > MAX_LIMIT)) {
    return next(createBadRequestError(`limit must be an integer from 1 to ${MAX_LIMIT}`));
  }

  next();
};
