import { Session } from '../models/Session.js';
import { ACCESS_TOKEN_TTL, REFRESH_TOKEN_TTL } from '../constants/auth.js';
import { generateToken, hashToken } from '../utils/tokens.js';

export const createSession = async (userId) => {
  const accessToken = generateToken();
  const refreshToken = generateToken();
  const now = Date.now();

  const session = await Session.create({
    userId,
    accessToken: hashToken(accessToken),
    refreshToken: hashToken(refreshToken),
    accessTokenValidUntil: new Date(now + ACCESS_TOKEN_TTL),
    refreshTokenValidUntil: new Date(now + REFRESH_TOKEN_TTL),
  });

  return {
    sessionId: session._id,
    accessToken,
    refreshToken,
    accessTokenValidUntil: session.accessTokenValidUntil,
    refreshTokenValidUntil: session.refreshTokenValidUntil,
  };
};
