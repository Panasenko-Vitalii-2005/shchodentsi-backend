import express from 'express';
import cors from 'cors';
import { errors } from 'celebrate';
import cookieParser from 'cookie-parser';
import apiRouter from './routes/index.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';

export const createApp = () => {
  const app = express();

  app.disable('x-powered-by');

  app.use(
    cors({
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      credentials: true,
    }),
  );

  app.use(express.json());
  app.use(cookieParser());

  app.get('/api/health', (req, res) => {
    res.status(200).json({
      status: 200,
      message: 'Server is running',
    });
  });

  app.use('/api', apiRouter);

  app.use(notFound);
  app.use(errors());
  app.use(errorHandler);

  return app;
};
