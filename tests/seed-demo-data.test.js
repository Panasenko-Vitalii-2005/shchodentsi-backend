import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { test } from 'node:test';
import mongoose from 'mongoose';

import { runDemoSeed } from '../scripts/seed-demo-data.js';
import { Article } from '../src/models/Article.js';
import { Category } from '../src/models/Category.js';
import { User } from '../src/models/User.js';
import { comparePassword } from '../src/utils/password.js';
import { validateCreateArticle } from '../src/validation/createArticleValidation.js';

const slugs = [
  'productivity',
  'health',
  'personal-development',
  'rest-and-sleep',
  'nutrition',
  'social-habits',
  'eco-habits',
  'finance',
];
const database = 'shchodentsi_test';
const writeArgs = ['--confirm-db', database];
const { ObjectId } = mongoose.Types;

const matches = (document, filter) => {
  if (filter.$or) return filter.$or.some((branch) => matches(document, branch));
  return Object.entries(filter).every(([key, value]) => {
    const candidates = value.$in ?? [value];
    return candidates.some((candidate) =>
      candidate instanceof ObjectId ? candidate.equals(document[key]) : candidate === document[key],
    );
  });
};

const mockDatabase = (t) => {
  const env = {
    MONGODB_URI: 'mongodb://mock.invalid/shchodentsi_test',
    NODE_ENV: 'test',
    SEED_DEMO_PASSWORD: randomBytes(16).toString('hex'),
  };
  const categories = slugs.map((slug) => ({ _id: new ObjectId(), slug }));
  const users = [{ _id: new ObjectId(), email: 'reader@example.com', savedArticles: [] }];
  const articles = [{ _id: new ObjectId(), ownerId: users[0]._id, title: 'Стаття читача' }];
  const writes = [];

  const connect = t.mock.method(mongoose, 'connect', async (uri, options) => {
    assert.equal(uri, env.MONGODB_URI);
    assert.equal(options.autoCreate, false);
    assert.equal(options.autoIndex, false);
    return { connection: { name: database } };
  });
  const disconnect = t.mock.method(mongoose, 'disconnect', async () => {});
  t.mock.method(User, 'createIndexes', async () => writes.push('indexes'));

  const mockFind = (model, documents) => {
    t.mock.method(model.collection, 'find', (filter) => ({
      toArray: async () => documents.filter((document) => matches(document, filter)),
    }));
  };
  mockFind(Category, categories);
  mockFind(User, users);
  mockFind(Article, articles);

  for (const [model, documents] of [
    [User, users],
    [Article, articles],
  ]) {
    t.mock.method(model.collection, 'bulkWrite', async (operations) => {
      writes.push(model.modelName);
      let upsertedCount = 0;
      for (const {
        updateOne: { filter, update, upsert },
      } of operations) {
        assert.equal(upsert, true);
        assert.deepEqual(Object.keys(update), ['$setOnInsert']);
        if (documents.some((document) => matches(document, filter))) continue;

        const document = mongoose.mongo.BSON.deserialize(
          mongoose.mongo.BSON.serialize(update.$setOnInsert),
        );
        assert.ok(!documents.some(({ _id }) => _id.equals(document._id)));
        if (model === User) {
          assert.ok(!users.some(({ email }) => email === document.email));
          assert.ok(
            document.savedArticles.every((id) => articles.some(({ _id }) => _id.equals(id))),
          );
        } else {
          assert.ok(users.some(({ _id }) => _id.equals(document.ownerId)));
        }
        documents.push(document);
        upsertedCount++;
      }
      return { upsertedCount };
    });
  }

  return { env, categories, users, articles, writes, connect, disconnect };
};

test('a default or explicit dry-run reads and validates without writes', async (t) => {
  const { env, writes, disconnect } = mockDatabase(t);
  for (const args of [[], ['--dry-run']]) {
    assert.deepEqual(await runDemoSeed(args, env), {
      database,
      dryRun: true,
      added: { users: 4, articles: 50 },
      total: { users: 4, articles: 50 },
    });
  }
  assert.deepEqual(writes, []);
  assert.equal(disconnect.mock.callCount(), 2);
});

test('seed writes valid demo data, then preserves documents on repeat', async (t) => {
  const { env, users, articles, categories } = mockDatabase(t);
  const regularUser = JSON.stringify(users[0]);
  const regularArticle = JSON.stringify(articles[0]);
  assert.deepEqual((await runDemoSeed(writeArgs, env)).added, { users: 4, articles: 50 });

  const demoUsers = users.slice(1);
  const demoArticles = articles.slice(1);
  for (const user of demoUsers) {
    await new User(user).validate();
    assert.match(user.name, /^\[Демо\] /u);
    assert.match(user.password, /^\$2[ab]\$12\$/);
    assert.ok(demoArticles.some(({ ownerId }) => ownerId.equals(user._id)));
  }
  assert.equal(new Set(demoUsers.map(({ password }) => password)).size, 4);
  assert.ok(await comparePassword(env.SEED_DEMO_PASSWORD, demoUsers[0].password));

  const saves = new Set();
  for (const article of demoArticles) {
    await new Article(article).validate();
    assert.deepEqual(validateCreateArticle({ ...article, category: String(article.category) }), []);
    assert.match(article.title, /^\[Демо\] /u);
    assert.equal(new URL(article.img).origin, 'https://res.cloudinary.com');
    assert.ok(article.createdAt instanceof Date);
    assert.deepEqual(article.updatedAt, article.createdAt);
    assert.ok(categories.some(({ _id }) => _id.equals(article.category)));
    const savedBy = demoUsers.filter(({ savedArticles }) =>
      savedArticles.some((id) => id.equals(article._id)),
    );
    assert.ok(savedBy.every(({ _id }) => !_id.equals(article.ownerId)));
    saves.add(savedBy.length);
  }
  assert.deepEqual(saves, new Set([0, 1, 2, 3]));
  assert.equal(new Set(demoArticles.map(({ category }) => String(category))).size, 8);
  assert.equal(
    demoArticles.filter(({ category }) => category.equals(categories[0]._id)).length,
    15,
  );
  assert.equal(JSON.stringify(users[0]), regularUser);
  assert.equal(JSON.stringify(articles[0]), regularArticle);

  demoUsers[0].savedArticles.push(demoArticles.at(-1)._id);
  demoArticles[0].article += ' Збережена зміна.';
  const snapshot = JSON.stringify({ users, articles });
  assert.deepEqual((await runDemoSeed(writeArgs, env)).added, { users: 0, articles: 0 });
  assert.equal(JSON.stringify({ users, articles }), snapshot);
});

test('missing categories fail before any writes', async (t) => {
  const { env, categories, writes, disconnect } = mockDatabase(t);
  categories.pop();
  await assert.rejects(runDemoSeed(writeArgs, env), /Missing categories: finance/);
  assert.deepEqual(writes, []);
  assert.equal(disconnect.mock.callCount(), 1);
});

test('an occupied demo email fails before any writes', async (t) => {
  const { env, users, writes, disconnect } = mockDatabase(t);
  users[0].email = 'demo.olena@shchodentsi.example';
  await assert.rejects(runDemoSeed(writeArgs, env), /User identity conflict/);
  assert.deepEqual(writes, []);
  assert.equal(disconnect.mock.callCount(), 1);
});

test('an occupied article ID fails before any writes', async (t) => {
  const { env, articles, writes, disconnect } = mockDatabase(t);
  await runDemoSeed(writeArgs, env);
  articles[1].title = 'Інша стаття';
  writes.length = 0;
  await assert.rejects(runDemoSeed(writeArgs, env), /Article identity conflict/);
  assert.deepEqual(writes, []);
  assert.equal(disconnect.mock.callCount(), 2);
});

test('a failed batch can be retried without changing existing seed documents', async (t) => {
  const { env, users, articles, disconnect } = mockDatabase(t);
  Article.collection.bulkWrite.mock.mockImplementationOnce(async () => {
    throw new Error('Simulated article write failure');
  });
  await assert.rejects(runDemoSeed(writeArgs, env), /Simulated article write failure/);
  assert.equal(users.length, 2);
  assert.deepEqual(users[1].savedArticles, []);
  assert.equal(articles.length, 1);
  const existing = JSON.stringify(users[1]);

  assert.deepEqual((await runDemoSeed(writeArgs, env)).added, { users: 3, articles: 50 });
  assert.equal(JSON.stringify(users[1]), existing);
  assert.equal(disconnect.mock.callCount(), 2);
});

test('writes require the matching database name and a non-production environment', async (t) => {
  const { env, writes, connect, disconnect } = mockDatabase(t);
  await assert.rejects(runDemoSeed(writeArgs, { ...env, NODE_ENV: 'production' }), /NODE_ENV/);
  await assert.rejects(runDemoSeed(['--dry-run', ...writeArgs], env), /Use --dry-run or/);
  assert.equal(connect.mock.callCount(), 0);
  await assert.rejects(runDemoSeed(['--confirm-db', 'other_test'], env), /does not match/);
  assert.deepEqual(writes, []);
  assert.equal(disconnect.mock.callCount(), 1);
});

test('a connection failure still closes the connection', async (t) => {
  const { env, writes, connect, disconnect } = mockDatabase(t);
  connect.mock.mockImplementationOnce(async () => {
    throw new Error('Simulated connection failure');
  });
  await assert.rejects(runDemoSeed(writeArgs, env), /Simulated connection failure/);
  assert.deepEqual(writes, []);
  assert.equal(disconnect.mock.callCount(), 1);
});
