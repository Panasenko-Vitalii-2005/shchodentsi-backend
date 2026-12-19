import { isCelebrateError } from 'celebrate';

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (isCelebrateError(err)) {
    const details = Array.from(err.details.values())
      .map((joiError) => joiError.message)
      .join('; ');

    return res.status(400).json({
      status: 400,
      message: details || 'Validation failed',
    });
  }

  const candidate = err.statusCode ?? err.status;
  const status =
    Number.isInteger(candidate) && candidate >= 400 && candidate <= 599 ? candidate : 500;

  res.status(status).json({
    status,
    message: status >= 500 ? 'Internal server error' : err.message,
  });
};
