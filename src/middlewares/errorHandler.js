export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const candidate = err.statusCode ?? err.status;
  const status =
    Number.isInteger(candidate) && candidate >= 400 && candidate <= 599 ? candidate : 500;

  res.status(status).json({
    status,
    message: status >= 500 ? 'Internal server error' : err.message,
  });
};
