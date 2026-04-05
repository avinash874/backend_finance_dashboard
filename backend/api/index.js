import app from '../src/app.js';
import { connectDatabase } from '../src/config/database.js';

/**
 * Vercel serverless entry: connects MongoDB once per warm instance, then forwards to Express.
 */
export default async function handler(req, res) {
  try {
    await connectDatabase();
  } catch (err) {
    console.error('Database connection failed:', err);
    res.status(500).json({ success: false, error: 'Database connection failed' });
    return;
  }
  app(req, res);
}
