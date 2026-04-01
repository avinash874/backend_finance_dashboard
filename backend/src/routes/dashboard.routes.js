import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller.js';
import { authenticate } from '../middleware/auth.js';
import {
  dashboardSummaryValidators,
  dashboardTrendsValidators,
  recentActivityValidators,
} from '../validators/dashboard.validators.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(authenticate);

router.get(
  '/summary',
  dashboardSummaryValidators,
  validateRequest,
  dashboardController.summary
);

router.get(
  '/trends',
  dashboardTrendsValidators,
  validateRequest,
  dashboardController.trends
);

router.get(
  '/recent',
  recentActivityValidators,
  validateRequest,
  dashboardController.recentActivity
);

export default router;
