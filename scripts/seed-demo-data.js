import { createHash, randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import mongoose from 'mongoose';

import { Article } from '../src/models/Article.js';
import { Category } from '../src/models/Category.js';
import { User } from '../src/models/User.js';
import { hashPassword } from '../src/utils/password.js';
import { validateCreateArticle } from '../src/validation/createArticleValidation.js';
import { demoContent } from './seed-demo-content.js';

const demoAuthors = [
  ['olena', 'Олена Левченко'],
  ['taras', 'Тарас Бондар'],
  ['iryna', 'Ірина Коваль'],
  ['andrii', 'Андрій Мельник'],
];
const imageBase = 'https://res.cloudinary.com/demo/image/upload/c_limit,h_800,q_80,w_1200';

const demoId = (key) => {
  const hex = createHash('sha256').update(`shchodentsi-demo/${key}`).digest('hex');
  return new mongoose.Types.ObjectId(hex.slice(0, 24));
};

const loadCategories = async () => {
  const slugs = demoContent.map(({ slug }) => slug);
  const documents = await Category.find({ slug: { $in: slugs } }, '_id slug').lean();
  const categories = new Map(documents.map(({ slug, _id }) => [slug, _id]));
  const missing = slugs.filter((slug) => !categories.has(slug));

  if (missing.length) {
    throw new Error(`Missing categories: ${missing.join(', ')}. Seed categories first.`);
  }
  if (categories.size !== documents.length) {
    throw new Error('Category slug conflict: expected one document per demo category.');
  }
  return categories;
};

const planSeed = (categories) => {
  const authors = demoAuthors.map(([key, name]) => ({
    user: {
      _id: demoId(`user/${key}`),
      email: `demo.${key}@shchodentsi.example`,
      name: `[Демо] ${name}`,
      savedArticles: [],
    },
    articles: [],
  }));

  for (const { slug, image, articles } of demoContent) {
    for (const [key, title, article] of articles) {
      const _id = demoId(`article/${slug}/${key}`);
      const ownerIndex = _id.id[0] % authors.length;
      const owner = authors[ownerIndex];
      const saves = _id.id[1] % (authors.length - ownerIndex);
      // Later authors save articles already inserted for earlier authors.
      for (const saver of authors.slice(ownerIndex + 1, ownerIndex + 1 + saves)) {
        saver.user.savedArticles.push(_id);
      }
      owner.articles.push({
        _id,
        title: `[Демо] ${title}`,
        article,
        img: `${imageBase}/${image}`,
        category: categories.get(slug),
        ownerId: owner.user._id,
      });
    }
  }
  return authors;
};

const userIdentity = ({ _id, email }) => ({ _id, email });
const articleIdentity = ({ _id, title, ownerId, category }) => ({ _id, title, ownerId, category });

const checkConflicts = async (users, articles) => {
  const usersById = new Map(users.map((user) => [String(user._id), user]));
  const articlesById = new Map(articles.map((article) => [String(article._id), article]));
  const [foundUsers, foundArticles] = await Promise.all([
    User.find(
      {
        $or: [
          { _id: { $in: users.map(({ _id }) => _id) } },
          { email: { $in: users.map(({ email }) => email) } },
        ],
      },
      '_id email',
    ).lean(),
    Article.find(
      { _id: { $in: articles.map(({ _id }) => _id) } },
      '_id title ownerId category',
    ).lean(),
  ]);

  for (const { _id, email } of foundUsers) {
    if (usersById.get(String(_id))?.email !== email) {
      throw new Error(`User identity conflict for _id ${_id} or email ${email}.`);
    }
  }
  for (const { _id, title, ownerId, category } of foundArticles) {
    const expected = articlesById.get(String(_id));
    if (
      expected.title !== title ||
      !expected.ownerId.equals(ownerId) ||
      !expected.category.equals(category)
    ) {
      throw new Error(`Article identity conflict for _id ${_id}.`);
    }
  }

  return { users: foundUsers.length, articles: foundArticles.length };
};

const validatePlan = async (plan, password) => {
  const now = new Date();
  return Promise.all(
    plan.map(async ({ user, articles }) => {
      const author = new User({
        ...user,
        password: await hashPassword(password),
        createdAt: now,
        updatedAt: now,
      });
      await author.validate();
      const validatedArticles = await Promise.all(
        articles.map(async (article) => {
          const errors = validateCreateArticle({ ...article, category: String(article.category) });
          if (errors.length) {
            throw new Error(`${article.title}: ${errors.join(', ')}`);
          }
          const document = new Article({ ...article, date: now, createdAt: now, updatedAt: now });
          await document.validate();
          return document.toObject();
        }),
      );
      return { user: author.toObject(), articles: validatedArticles };
    }),
  );
};

const upsert = (filter, document) => ({
  updateOne: { filter, update: { $setOnInsert: document }, upsert: true },
});

const writeSeed = async (plan, createUserIndex) => {
  if (createUserIndex) await User.createIndexes();

  const added = { users: 0, articles: 0 };
  for (const { user, articles } of plan) {
    const users = await User.bulkWrite([upsert(userIdentity(user), user)], { timestamps: false });
    const stories = await Article.bulkWrite(
      articles.map((article) => upsert(articleIdentity(article), article)),
      { timestamps: false },
    );
    added.users += users.upsertedCount;
    added.articles += stories.upsertedCount;
  }
  return added;
};

export const runDemoSeed = async (args, env = process.env) => {
  const { values } = parseArgs({
    args,
    options: { 'dry-run': { type: 'boolean' }, 'confirm-db': { type: 'string' } },
  });
  const confirmedDatabase = values['confirm-db'];
  const dryRun = confirmedDatabase === undefined;
  if (!dryRun && (values['dry-run'] || !confirmedDatabase.trim())) {
    throw new Error('Use --dry-run or --confirm-db <test database name>.');
  }
  if (!dryRun && env.NODE_ENV === 'production') {
    throw new Error('Demo seed writes are disabled when NODE_ENV=production.');
  }
  if (!env.MONGODB_URI) throw new Error('MONGODB_URI is not defined.');

  const password = env.SEED_DEMO_PASSWORD ?? randomBytes(24).toString('base64url');
  if (password.length < 8 || password.length > 128) {
    throw new Error('SEED_DEMO_PASSWORD must be between 8 and 128 characters long.');
  }

  try {
    const { connection } = await mongoose.connect(env.MONGODB_URI, {
      autoCreate: false,
      autoIndex: false,
      serverSelectionTimeoutMS: 10000,
    });
    const database = connection.name;
    if (!dryRun && confirmedDatabase !== database) {
      throw new Error(
        `Connected to ${database}, which does not match --confirm-db ${confirmedDatabase}.`,
      );
    }

    const plan = planSeed(await loadCategories());
    const users = plan.map(({ user }) => user);
    const articles = plan.flatMap((author) => author.articles);
    const existing = await checkConflicts(users, articles);
    const validated = await validatePlan(plan, password);
    const total = { users: users.length, articles: articles.length };
    const added = dryRun
      ? { users: total.users - existing.users, articles: total.articles - existing.articles }
      : await writeSeed(validated, existing.users < total.users);

    return { database, dryRun, added, total };
  } finally {
    await mongoose.disconnect();
  }
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await import('dotenv/config');
    const { database, dryRun, added, total } = await runDemoSeed(process.argv.slice(2));
    const label = dryRun ? 'to add' : 'added';
    process.stdout.write(
      `${dryRun ? 'Dry-run' : 'Seed'} for ${database}: ` +
        `${added.users} authors ${label}, ${total.users - added.users} already present; ` +
        `${added.articles} articles ${label}, ${total.articles - added.articles} already present.\n`,
    );
  } catch (error) {
    const message =
      error.code === 11000 ? 'MongoDB identity conflict (duplicate key).' : error.message;
    process.stderr.write(`Demo seed failed: ${message}\n`);
    process.exitCode = 1;
  }
}
