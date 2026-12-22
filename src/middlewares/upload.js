import multer from 'multer';

const createBadRequestError = (message) => {
  const error = new Error(message);
  error.status = 400;
  return error;
};

const multerUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 1 * 1024 * 1024,
    files: 1,
    fields: 5,
    parts: 6,
  },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      return cb(createBadRequestError('Only image files are allowed'));
    }
    cb(null, true);
  },
});

export const uploadArticleImage = (req, res, next) => {
  multerUpload.single('img')(req, res, (err) => {
    if (!err) {
      return next();
    }
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(createBadRequestError('Image size must not exceed 1MB'));
      }
      return next(createBadRequestError(err.message));
    }
    if (!err.status) {
      err.status = 400;
    }
    next(err);
  });
};
