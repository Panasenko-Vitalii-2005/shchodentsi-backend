import 'dotenv/config';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT || 3001);

const app = createApp();

app.listen(PORT, () => {
  process.stdout.write(`Server is running on port ${PORT}\n`);
});
