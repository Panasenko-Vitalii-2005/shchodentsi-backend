import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_TTL,
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_TTL,
} from '../constants/auth.js';
import { registerUser } from '../services/auth.js';

const getCookieOptions = (maxAge) => {
  const isProduction = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge,
  };
};

export const registerUserController = async (req, res) => {
  const { user, session } = await registerUser(req.body);

  res.cookie(ACCESS_TOKEN_COOKIE, session.accessToken, getCookieOptions(ACCESS_TOKEN_TTL));
  res.cookie(REFRESH_TOKEN_COOKIE, session.refreshToken, getCookieOptions(REFRESH_TOKEN_TTL));

  res.status(201).json({
    status: 201,
    message: 'Successfully registered a user!',
    data: user,
  });
};
