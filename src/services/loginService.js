import validator from 'validator';
import { User } from '../models/User.js';
import { comparePassword } from '../utils/password.js';
import { createSession } from './session.js';

const createHttpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

export const loginUser = async ({ email, password } = {}) => {
  if (typeof email !== 'string' || typeof password !== 'string' || !password) {
    throw createHttpError(400, 'Email and password are required');
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!validator.isEmail(normalizedEmail)) {
    throw createHttpError(400, 'Invalid email format');
  }

  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    throw createHttpError(401, 'Invalid email or password');
  }

  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw createHttpError(401, 'Invalid email or password');
  }

  const session = await createSession(user._id);

  return { user, session };
};
