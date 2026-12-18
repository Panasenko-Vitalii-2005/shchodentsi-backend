import { loginUser } from '../services/loginService.js';
import { setAuthCookies } from '../utils/cookies.js';

export const loginController = async (req, res) => {
  const { user, session } = await loginUser(req.body ?? {});

  setAuthCookies(res, session);

  res.status(200).json({
    status: 200,
    message: 'Successfully logged in',
    data: user,
  });
};
