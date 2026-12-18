import 'dotenv/config';
import mongoose from 'mongoose';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

import { connectDB } from '../src/db/connectDB.js';
import { User } from '../src/models/User.js';
import { Session } from '../src/models/Session.js';
import { hashPassword, comparePassword } from '../src/utils/password.js';
import { hashToken } from '../src/utils/tokens.js';
import { createSession } from '../src/services/session.js';

let userId;

const pass = (message) => {
  process.stdout.write(`PASS: ${message}\n`);
};

try {
  await connectDB();
  await Promise.all([User.init(), Session.init()]);

  const password = 'TestPassword123!';
  const passwordHash = await hashPassword(password);

  assert.notEqual(passwordHash, password);
  assert.equal(await comparePassword(password, passwordHash), true);
  assert.equal(await comparePassword('WrongPassword', passwordHash), false);
  pass('Password hashing and verification');

  const longPassword = 'a'.repeat(127) + 'b';
  const longHash = await hashPassword(longPassword);

  assert.equal(await comparePassword(longPassword, longHash), true);
  assert.equal(await comparePassword('a'.repeat(128), longHash), false);
  pass('Long password verification');

  const user = await User.create({
    name: 'Test User',
    email: `test-${randomUUID()}@example.com`,
    password: passwordHash,
  });

  userId = user._id;
  assert.ok(userId);
  pass('User creation');

  const storedUser = await User.findById(userId);
  assert.ok(storedUser);
  assert.equal(storedUser.password, undefined);
  assert.equal(user.toJSON().password, undefined);
  pass('Password is hidden');

  const userWithPassword = await User.findById(userId).select('+password');

  assert.equal(await comparePassword(password, userWithPassword.password), true);
  pass('Login password verification');

  const session = await createSession(userId);

  assert.ok(session.sessionId);
  assert.ok(session.accessToken);
  assert.ok(session.refreshToken);
  assert.notEqual(session.accessToken, session.refreshToken);
  pass('Session creation');

  const storedSession = await Session.findById(session.sessionId).select(
    '+accessToken +refreshToken',
  );

  assert.equal(storedSession.accessToken, hashToken(session.accessToken));
  assert.equal(storedSession.refreshToken, hashToken(session.refreshToken));
  assert.notEqual(storedSession.accessToken, session.accessToken);
  assert.notEqual(storedSession.refreshToken, session.refreshToken);
  pass('Tokens are stored as hashes');

  assert.ok(storedSession.accessTokenValidUntil.getTime() > Date.now());
  assert.ok(storedSession.refreshTokenValidUntil > storedSession.accessTokenValidUntil);
  pass('Token expiration dates');

  assert.equal(storedSession.toJSON().accessToken, undefined);
  assert.equal(storedSession.toJSON().refreshToken, undefined);
  pass('Tokens are hidden from JSON');

  process.stdout.write('\nAll smoke tests passed\n');
} catch (error) {
  process.stderr.write(`FAIL: ${error.name}\n`);
  process.exitCode = 1;
} finally {
  try {
    if (userId) {
      await Session.deleteMany({ userId });
      await User.deleteOne({ _id: userId });
      process.stdout.write('Test data removed\n');
    }
  } finally {
    await mongoose.disconnect();
  }
}
