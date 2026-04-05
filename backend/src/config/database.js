import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDatabase() {
  mongoose.set('strictQuery', true);
  // Reuse socket on warm serverless invocations (e.g. Vercel) instead of reconnecting every request
  if (mongoose.connection.readyState === 1) {
    return;
  }
  await mongoose.connect(env.mongoUri);
}
