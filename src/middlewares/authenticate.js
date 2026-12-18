import { ACCESS_TOKEN_COOKIE } from '../constants/auth.js';
import { Session } from '../models/Session.js';
import { User } from '../models/User.js';
import { hashToken } from '../utils/tokens.js';

const createUnauthorizedError = (message) => {
  const error = new Error(message);
  error.status = 401;
  return error;
};

export const authenticate = async (req, _res, next) => {
  const accessToken = req.cookies?.[ACCESS_TOKEN_COOKIE];

  if (typeof accessToken !== 'string' || !accessToken) {
    return next(createUnauthorizedError('Access token is missing'));
  }

  const accessTokenHash = hashToken(accessToken);

  const session = await Session.findOne({ accessToken: accessTokenHash });

  if (!session) {
    return next(createUnauthorizedError('Session not found'));
  }

  if (session.accessTokenValidUntil <= new Date()) {
    return next(createUnauthorizedError('Access token expired'));
  }

  const user = await User.findById(session.userId);

  if (!user) {
    return next(createUnauthorizedError('User not found'));
  }

  req.user = user;
  req.session = session;

  next();
};
