# Щоденці — Backend

REST API для командного FullStack-проєкту GoIT «Щоденці».

## Tech Stack

- Node.js 22+
- Express 5
- JavaScript (ES Modules)
- CORS
- Cookie Parser
- Dotenv
- ESLint
- Prettier

## Getting Started

### Installation

```bash
npm ci
```

### Environment Variables

Створіть файл `.env` на основі `.env.template`.

```env
PORT=3001
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

Не додавайте файл `.env` до Git.

### Development

```bash
npm run dev
```

### Production

```bash
npm start
```

### Початкове заповнення категорій

Укажіть `MONGODB_URI` потрібної бази даних у `.env` і виконайте з кореня проєкту:

```bash
npm run seed:categories
```

Скрипт додає відсутні початкові категорії за `slug` і виводить кількість доданих та вже наявних категорій. Повторний запуск зберігає наявні документи та їхні `_id`.

## Scripts

| Command                   | Description                               |
| ------------------------- | ----------------------------------------- |
| npm run dev               | Development server with watch mode        |
| npm start                 | Start server                              |
| npm run lint              | ESLint check                              |
| npm run format            | Format source files                       |
| npm run format:check      | Check formatting                          |
| npm run seed:categories   | Seed the initial categories               |
| npm run test:current-user | Current user HTTP tests (mocked database) |

## Project Structure

```text
src/
  config/
  constants/
  controllers/
  db/
  middlewares/
  models/
  routes/
  services/
  utils/
  validation/
  app.js
  server.js
```

## API Endpoints

### System

| Method | Endpoint    |
| ------ | ----------- |
| GET    | /api/health |

### Auth

| Method | Endpoint           | Access  |
| ------ | ------------------ | ------- |
| POST   | /api/auth/register | Public  |
| POST   | /api/auth/login    | Public  |
| POST   | /api/auth/logout   | Private |
| POST   | /api/auth/refresh  | Session |

### Users

| Method | Endpoint                       | Access  |
| ------ | ------------------------------ | ------- |
| GET    | /api/users/:userId             | Public  |
| GET    | /api/users/me                  | Private |
| GET    | /api/users/me/articles         | Private |
| GET    | /api/users/me/saved            | Private |
| POST   | /api/users/me/saved/:articleId | Private |
| DELETE | /api/users/me/saved/:articleId | Private |

`GET /api/users/me` is implemented and requires a valid `accessToken` cookie.
It returns `200` with `{ status, message, data }`, where `data` contains
`_id`, `name`, `email`, `avatarUrl`, `savedArticles`, `createdAt`, and `updatedAt`.
Passwords and session tokens are never included. Missing, invalid, or expired
authentication returns `401`.

### Articles

| Method | Endpoint                  | Access  |
| ------ | ------------------------- | ------- |
| GET    | /api/articles             | Public  |
| GET    | /api/articles/:articleId  | Public  |
| GET    | /api/articles/recommended | Public  |
| POST   | /api/articles             | Private |

## Git Workflow

- main — stable version
- dev — integration branch
- feature/* — individual development branches
- fix/* — bug fixes

Зміни додаються через Pull Request після Code Review.

## Project Status

Initial project foundation.

- Express server configured.
- CORS and cookie parsing configured.
- Global error handling implemented.
- API route placeholders created.
- MongoDB connection and shared models implemented.
- Authentication middleware and current user endpoint implemented.
- Remaining endpoint logic and validation pending.

All placeholder endpoints currently return HTTP 501.
Access labels on placeholder endpoints describe intended access, not implemented protection.
API contracts are preliminary and subject to team agreement.

## Frontend Repository

https://github.com/Panasenko-Vitalii-2005/shchodentsi-frontend
