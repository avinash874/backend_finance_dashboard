import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

/**
 * Run after express-validator chains on the route.
 */
export function validateRequest(req, _res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const details = result.array().map((e) => ({
      field: e.type === 'field' ? e.path : e.type,
      message: e.msg,
    }));
    return next(new ApiError(400, 'Invalid request data', details));
  }
  next();
}
