import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';
import { Session } from '../src/models/Session.js';
import { hashToken } from '../src/utils/tokens.js';

describe('GET /api/users/me', () => {
  let server;
  let url;
  const token = 'test-access-token';
  const userId = '507f1f77bcf86cd799439011';
  const activeSession = () => ({
    userId,
    accessTokenValidUntil: new Date(Date.now() + 60_000),
  });

  before(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await once(server, 'listening');
    url = `http://127.0.0.1:${server.address().port}/api/users/me`;
  });

  after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  const request = (cookie = `accessToken=${token}`) =>
    fetch(url, { headers: cookie ? { Cookie: cookie } : {} });

  const assertUnauthorized = async (response, message) => {
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { status: 401, message });
  };

  it('returns only safe fields of the authenticated user', async (t) => {
    const user = new User({
      _id: userId,
      name: 'Test User',
      email: 'test@example.com',
      password: 'must-not-be-returned',
      avatarUrl: 'https://example.com/avatar.png',
      savedArticles: ['507f1f77bcf86cd799439012'],
      createdAt: new Date('2026-01-01T00:00:00Z'),
      updatedAt: new Date('2026-01-02T00:00:00Z'),
    });
    const sessionLookup = t.mock.method(Session, 'findOne', async () => activeSession());
    const userLookup = t.mock.method(User, 'findById', async () => user);

    const response = await request();
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      status: 200,
      message: 'Successfully fetched current user',
      data: {
        _id: userId,
        name: 'Test User',
        email: 'test@example.com',
        avatarUrl: 'https://example.com/avatar.png',
        savedArticles: ['507f1f77bcf86cd799439012'],
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-02T00:00:00.000Z',
      },
    });
    assert.deepEqual(sessionLookup.mock.calls[0].arguments, [{ accessToken: hashToken(token) }]);
    assert.deepEqual(userLookup.mock.calls[0].arguments, [userId]);
  });

  it('rejects a missing access cookie before querying the database', async (t) => {
    const lookup = t.mock.method(Session, 'findOne', async () => null);
    await assertUnauthorized(await request(''), 'Access token is missing');
    assert.equal(lookup.mock.callCount(), 0);
  });

  it('does not accept a refresh cookie instead of an access cookie', async (t) => {
    const lookup = t.mock.method(Session, 'findOne', async () => null);
    await assertUnauthorized(await request('refreshToken=test-refresh'), 'Access token is missing');
    assert.equal(lookup.mock.callCount(), 0);
  });

  it('rejects an unknown access token', async (t) => {
    t.mock.method(Session, 'findOne', async () => null);
    await assertUnauthorized(await request(), 'Session not found');
  });

  it('rejects an expired access token before loading the user', async (t) => {
    t.mock.method(Session, 'findOne', async () => ({
      ...activeSession(),
      accessTokenValidUntil: new Date(Date.now() - 60_000),
    }));
    const lookup = t.mock.method(User, 'findById', async () => null);
    await assertUnauthorized(await request(), 'Access token expired');
    assert.equal(lookup.mock.callCount(), 0);
  });

  it('rejects a session belonging to a deleted user', async (t) => {
    t.mock.method(Session, 'findOne', async () => activeSession());
    t.mock.method(User, 'findById', async () => null);
    await assertUnauthorized(await request(), 'User not found');
  });

  it('handles database failures without exposing internal details', async (t) => {
    t.mock.method(Session, 'findOne', async () => {
      throw new Error('Private database connection details');
    });
    const response = await request();
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { status: 500, message: 'Internal server error' });
  });
});
