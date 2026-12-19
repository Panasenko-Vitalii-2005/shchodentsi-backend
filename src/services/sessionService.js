import { Session } from '../models/Session.js';
import { ACCESS_TOKEN_TTL, REFRESH_TOKEN_TTL } from '../constants/auth.js';
import { generateToken, hashToken } from '../utils/tokens.js';

export const logoutUser = async (sessionId) => {
  await Session.deleteOne({ _id: sessionId });
};

export const refreshUserSession = async (refreshToken) => {
  if (typeof refreshToken !== 'string' || !refreshToken) {
    const error = new Error('Refresh token is missing');
    error.status = 401;
    throw error;
  }

  const refreshTokenHash = hashToken(refreshToken);

  const newAccessToken = generateToken();
  const newRefreshToken = generateToken();

  const now = Date.now();

  const accessTokenValidUntil = new Date(now + ACCESS_TOKEN_TTL);
  const refreshTokenValidUntil = new Date(now + REFRESH_TOKEN_TTL);

  const session = await Session.findOneAndUpdate(
    {
      refreshToken: refreshTokenHash,
      refreshTokenValidUntil: { $gt: new Date(now) },
    },
    {
      $set: {
        accessToken: hashToken(newAccessToken),
        refreshToken: hashToken(newRefreshToken),
        accessTokenValidUntil,
        refreshTokenValidUntil,
      },
    },
    {
      new: true,
    },
  );

  if (!session) {
    const error = new Error('Invalid or expired refresh token');
    error.status = 401;
    throw error;
  }

  return {
    sessionId: session._id,
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    accessTokenValidUntil,
    refreshTokenValidUntil,
  };
};
