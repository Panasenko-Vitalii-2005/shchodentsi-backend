import { User } from '../models/User.js';
import { hashPassword } from '../utils/password.js';
import { createSession } from './session.js';
import { createError } from '../utils/createError.js';

export const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw createError(409, 'Email in use');
  }

  const hashedPassword = await hashPassword(password);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  const session = await createSession(user._id);

  return { user, session };
};
