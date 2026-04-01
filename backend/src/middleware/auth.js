import { User } from '../models/User.js';
import { USER_STATUS } from '../constants/userStatus.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyToken } from '../utils/jwt.js';

/**
 * Requires `Authorization: Bearer <token>`. Attaches `req.user` (lean document with password excluded).
 */
export async function authenticate(req, _res, next) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new ApiError(401, 'Authentication required');
    }
    const raw = header.slice(7);
    let decoded;
    try {
      decoded = verifyToken(raw);
    } catch {
      throw new ApiError(401, 'Invalid or expired token');
    }
    if (typeof decoded.sub !== 'string' || typeof decoded.role !== 'string') {
      throw new ApiError(401, 'Malformed token payload');
    }
    const user = await User.findById(decoded.sub);
    if (!user) {
      throw new ApiError(401, 'User no longer exists');
    }
    if (user.status === USER_STATUS.INACTIVE) {
      throw new ApiError(403, 'Account is inactive');
    }
    req.user = user;
    req.auth = { userId: user._id.toString(), role: user.role };
    next();
  } catch (err) {
    next(err);
  }
}
