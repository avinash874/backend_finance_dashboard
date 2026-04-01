import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/database.js';

async function main() {
  await connectDatabase();
  app.listen(env.port, () => {
    console.log(`Finance API listening on port ${env.port} (${env.nodeEnv})`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
