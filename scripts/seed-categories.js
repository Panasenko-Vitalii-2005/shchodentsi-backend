import 'dotenv/config';
import mongoose from 'mongoose';

import { connectDB } from '../src/db/connectDB.js';
import { Category } from '../src/models/Category.js';

const categories = [
  { name: 'Продуктивність', slug: 'productivity' },
  { name: 'Здоров’я', slug: 'health' },
  { name: 'Особистісний розвиток', slug: 'personal-development' },
  { name: 'Відпочинок і сон', slug: 'rest-and-sleep' },
  { name: 'Харчування', slug: 'nutrition' },
  { name: 'Соціальні звички', slug: 'social-habits' },
  { name: 'Екологічні звички', slug: 'eco-habits' },
  { name: 'Фінанси', slug: 'finance' },
];

try {
  await connectDB();
  await Category.init();

  const now = new Date();
  const operations = categories.map(({ name, slug }) => ({
    updateOne: {
      filter: { slug },
      update: { $setOnInsert: { name, createdAt: now, updatedAt: now } },
      upsert: true,
      timestamps: false,
    },
  }));
  const { upsertedCount, matchedCount } = await Category.bulkWrite(operations);

  process.stdout.write(`Categories added: ${upsertedCount}; already present: ${matchedCount}\n`);
} catch (error) {
  process.stderr.write(`Category seed failed: ${error.message}\n`);
  process.exitCode = 1;
} finally {
  try {
    await mongoose.disconnect();
  } catch (error) {
    process.stderr.write(`MongoDB disconnect failed: ${error.message}\n`);
    process.exitCode = 1;
  }
}
