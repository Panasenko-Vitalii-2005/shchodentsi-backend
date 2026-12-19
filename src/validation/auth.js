import validator from 'validator';
import { createError } from '../utils/createError.js';

export const validateRegisterBody = (req, _res, next) => {
  const { name, email, password } = req.body ?? {};

  if (typeof name !== 'string' || !name.trim()) {
    throw createError(400, 'Name is required');
  }
  if (name.trim().length > 32) {
    throw createError(400, 'Name must be at most 32 characters long');
  }

  if (typeof email !== 'string' || !email.trim()) {
    throw createError(400, 'Email is required');
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail.length > 64 || !validator.isEmail(normalizedEmail)) {
    throw createError(400, 'Email must be a valid email address up to 64 characters');
  }

  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    throw createError(400, 'Password must be between 8 and 128 characters long');
  }

  req.body = {
    name: name.trim(),
    email: normalizedEmail,
    password,
  };

  next();
};
