import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as authController from '../controllers/auth.controller.js';
import { registerValidators, loginValidators } from '../validators/auth.validators.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { success: false, error: 'Too many authentication attempts. Try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post(
  '/register',
  authLimiter,
  registerValidators,
  validateRequest,
  authController.register
);

router.post('/login', authLimiter, loginValidators, validateRequest, authController.login);

export default router;
