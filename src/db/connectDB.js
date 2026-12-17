import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI is not defined');
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  process.stdout.write('MongoDB connected successfully\n');
};
