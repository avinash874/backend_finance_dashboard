import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

function formatMongooseValidationError(err) {
  const messages = Object.values(err.errors).map((e) => e.message);
  return { message: 'Validation failed', details: messages };
}

/**
 * Global error middleware — keep last in the chain.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const { message, details } = formatMongooseValidationError(err);
    return res.status(400).json({ success: false, error: message, details });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      success: false,
      error: `Invalid ${err.path}: ${err.value}`,
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern ?? {})[0] ?? 'field';
    return res.status(409).json({
      success: false,
      error: `Duplicate value for ${field}`,
    });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }

  console.error(err);
  const message =
    env.nodeEnv === 'production' ? 'Internal server error' : err.message ?? 'Internal server error';
  return res.status(500).json({ success: false, error: message });
}
