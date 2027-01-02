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

### Демонстраційні дані

Скрипт готує 4 демо-авторів і 50 україномовних статей. Автори та заголовки мають позначку `[Демо]`. У категорії `productivity` є 15 статей для перевірки пагінації. Для сортування Popular демо-автори зберігають статті одне одного, тож статті мають від 0 до 3 початкових збережень.

1. Укажіть у `MONGODB_URI` адресу окремої тестової бази разом з її назвою. У цій базі вже мають бути всі 8 категорій. Якщо їх бракує, спершу запустіть `npm run seed:categories` з гілки, де ця команда доступна.
2. Якщо потрібен вхід під демо-авторами, задайте `SEED_DEMO_PASSWORD` у своєму `.env` або середовищі (від 8 до 128 символів). Без цієї змінної скрипт згенерує випадковий пароль і збереже лише його bcrypt-хеш. Адреси авторів мають вигляд `demo.<ім’я>@shchodentsi.example`, де `<ім’я>` — `olena`, `taras`, `iryna` або `andrii`.
3. Виконайте перевірку. Режим dry-run підключається до бази, читає категорії, перевіряє конфлікти та валідує дані. Він не створює документи, колекції чи індекси. Це також типовий режим команди без аргументів.

   ```bash
   npm run seed:demo -- --dry-run
   ```

4. Перевірте назву підключеної тестової бази у виводі й явно підтвердьте запис. У прикладі `shchodentsi_test` — назва тестової бази.

   ```bash
   npm run seed:demo -- --confirm-db shchodentsi_test
   ```

Запис дозволено, лише коли `--confirm-db` точно відповідає назві підключеної бази і `NODE_ENV` відрізняється від `production`. Повторний запуск додає лише відсутні демо-документи. Змінені паролі та списки збережень наявних авторів зберігаються.

## Scripts

| Command                   | Description                               |
| ------------------------- | ----------------------------------------- |
| npm run dev               | Development server with watch mode        |
| npm start                 | Start server                              |
| npm run lint              | ESLint check                              |
| npm run format            | Format source files                       |
| npm run format:check      | Check formatting                          |
| npm run seed:demo         | Preview or seed demo data                 |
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
