import * as userService from '../services/user.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await userService.listUsers();
  res.json({ success: true, data: users });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { role, status } = req.body;
  const user = await userService.updateUserByAdmin(req.params.id, { role, status });
  res.json({ success: true, data: user });
});
