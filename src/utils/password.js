import bcrypt from 'bcrypt';
import { createHash } from 'node:crypto';

const SALT_ROUNDS = 12;

const preparePassword = (password) =>
  createHash('sha256').update(password, 'utf8').digest('base64');

export const hashPassword = async (password) => bcrypt.hash(preparePassword(password), SALT_ROUNDS);

export const comparePassword = async (password, hash) =>
  bcrypt.compare(preparePassword(password), hash);
