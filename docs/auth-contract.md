# Authentication Contract

## Models

### User

Import: `src/models/User.js`

- `_id`: ObjectId
- `name`: String
- `email`: String, unique
- `password`: password hash, excluded by default
- `avatarUrl`: String
- `savedArticles`: ObjectId[]
- `createdAt`: Date
- `updatedAt`: Date

### Session

Import: `src/models/Session.js`

- `_id`: ObjectId
- `userId`: ObjectId, references User
- `accessToken`: SHA-256 token hash
- `refreshToken`: SHA-256 token hash
- `accessTokenValidUntil`: Date
- `refreshTokenValidUntil`: Date
- `createdAt`: Date
- `updatedAt`: Date

Expired sessions are automatically removed by a TTL index.

## Shared utilities

### src/utils/password.js

- `hashPassword(password)`
- `comparePassword(password, hash)`

Always use these functions instead of calling bcrypt directly.
Validate the original password before hashing.

### src/utils/tokens.js

- `generateToken()`
- `hashToken(token)`

Never store raw session tokens in MongoDB.

### src/services/session.js

- `createSession(userId)`

Returns:

- sessionId
- accessToken
- refreshToken
- accessTokenValidUntil
- refreshTokenValidUntil

Raw tokens are returned for cookie creation only.

## Token configuration

Defined in `src/constants/auth.js`.

- Access token lifetime: 15 minutes
- Refresh token lifetime: 30 days
- Access cookie: accessToken
- Refresh cookie: refreshToken

Cookies must be HttpOnly.
Production cookies must use Secure.
Cookie scope, SameSite and CSRF protection must be agreed
with frontend developers before deployment.

## Endpoint responsibilities

### Registration

1. Validate input.
2. Check email uniqueness.
3. Hash password using hashPassword.
4. Create User.
5. Create session using createSession.
6. Set authentication cookies.
7. Return safe user data.

### Login

1. Find User using email and select('+password').
2. Verify password using comparePassword.
3. Create session using createSession.
4. Set authentication cookies.
5. Return safe user data.

### Authentication middleware

1. Read accessToken cookie.
2. Hash token using hashToken.
3. Find matching Session.
4. Check access token expiration.
5. Load the associated User.
6. Attach authenticated user to the request.

### Logout

1. Identify the current session.
2. Delete the current session.
3. Clear authentication cookies.

### Current user

`GET /api/users/me` uses `authenticate` followed by `getCurrentUserController`.
The controller returns the user loaded by the middleware without another database query.

- `200`: `{ status: 200, message: 'Successfully fetched current user', data }`.
- `data`: `_id`, `name`, `email`, `avatarUrl`, `savedArticles`, `createdAt`, `updatedAt`.
- `401`: missing access token, unknown session, expired access token, or missing user.
- Passwords and session tokens are excluded from the response.
- No request body or parameters are required.

### Refresh

1. Read refreshToken cookie.
2. Hash token using hashToken.
3. Find matching Session.
4. Check refresh token expiration.
5. Atomically rotate both tokens.
6. Update authentication cookies.

## Database testing

Run:

npm run test:db

Use a development database only.

## Status

Shared models and utilities passed database smoke tests.

Authentication middleware and the current user endpoint are implemented.
Registration, login, logout, refresh, cookie handling, request validation,
and refresh rotation are not implemented in dev yet.

Run `npm run test:current-user` for HTTP tests using mocked database queries.
These tests exercise the router, authentication middleware, and controller,
but do not verify a live MongoDB connection or the login cookie flow.

This contract is subject to team approval.
