import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/authorize.js';
import { updateUserValidators } from '../validators/user.validators.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(authenticate);

router.get('/', requireAdmin, userController.listUsers);

router.patch(
  '/:id',
  requireAdmin,
  updateUserValidators,
  validateRequest,
  userController.updateUser
);

export default router;
