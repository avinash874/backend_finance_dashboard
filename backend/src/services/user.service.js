import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * @param {string} userId
 * @param {{ role?: string; status?: string }} updates
 */
export async function updateUserByAdmin(userId, updates) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  if (updates.role !== undefined) user.role = updates.role;
  if (updates.status !== undefined) user.status = updates.status;
  await user.save();
  return user.toSafeJSON();
}

export async function listUsers() {
  const users = await User.find().sort({ createdAt: -1 }).lean();
  return users.map((u) => ({
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  }));
}
