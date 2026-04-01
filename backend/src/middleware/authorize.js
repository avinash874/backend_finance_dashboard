import { ROLES } from '../constants/roles.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * @param {readonly string[]} allowedRoles - Any of these roles may access the route
 */
export function authorize(...allowedRoles) {
  const set = new Set(allowedRoles);
  return (req, _res, next) => {
    try {
      if (!req.user) {
        throw new ApiError(401, 'Authentication required');
      }
      if (!set.has(req.user.role)) {
        throw new ApiError(
          403,
          `This action requires one of: ${allowedRoles.join(', ')}. Your role is ${req.user.role}.`
        );
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

/** Shorthand: Admin only */
export const requireAdmin = authorize(ROLES.ADMIN);

/** Analyst or Admin (read financial records & insights) */
export const requireAnalystOrAdmin = authorize(ROLES.ANALYST, ROLES.ADMIN);
