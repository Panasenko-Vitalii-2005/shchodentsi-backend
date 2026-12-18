import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB } from './db/connectDB.js';

const PORT = Number(process.env.PORT || 3001);

const startServer = async () => {
  try {
    await connectDB();

    const app = createApp();

    app.listen(PORT, () => {
      process.stdout.write(`Server is running on port ${PORT}\n`);
    });
  } catch (error) {
    process.stderr.write(`Server initialization failed: ${error.name}\n`);
    process.exit(1);
  }
};

startServer();
