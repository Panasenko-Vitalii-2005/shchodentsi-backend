import { logoutUser, refreshUserSession } from '../services/sessionService.js';
import { REFRESH_TOKEN_COOKIE } from '../constants/auth.js';
import { setAuthCookies, clearAuthCookies } from '../utils/cookies.js';

export const logoutController = async (req, res) => {
  const sessionId = req.session._id;

  await logoutUser(sessionId);

  clearAuthCookies(res);

  res.status(204).send();
};

export const refreshController = async (req, res) => {
  const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];

  const session = await refreshUserSession(refreshToken);

  setAuthCookies(res, session);

  res.status(200).json({
    status: 200,
    message: 'Session successfully refreshed',
  });
};
