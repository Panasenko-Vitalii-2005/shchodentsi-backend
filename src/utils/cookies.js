import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from '../constants/auth.js';

const getBaseCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
  };
};

export const setAuthCookies = (res, session) => {
  const baseOptions = getBaseCookieOptions();

  res.cookie(ACCESS_TOKEN_COOKIE, session.accessToken, {
    ...baseOptions,
    expires: session.accessTokenValidUntil,
  });

  res.cookie(REFRESH_TOKEN_COOKIE, session.refreshToken, {
    ...baseOptions,
    expires: session.refreshTokenValidUntil,
  });
};

export const clearAuthCookies = (res) => {
  const baseOptions = getBaseCookieOptions();

  res.clearCookie(ACCESS_TOKEN_COOKIE, baseOptions);
  res.clearCookie(REFRESH_TOKEN_COOKIE, baseOptions);
};
