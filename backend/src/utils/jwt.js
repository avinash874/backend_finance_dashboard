import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * @param {{ sub: string; role: string }} payload
 */
export function signToken(payload) {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
    issuer: 'finance-dashboard-api',
  });
}

/**
 * @param {string} token
 */
export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret, { issuer: 'finance-dashboard-api' });
}
