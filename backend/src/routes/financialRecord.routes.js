import { Router } from 'express';
import * as financialRecordController from '../controllers/financialRecord.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireAdmin, requireAnalystOrAdmin } from '../middleware/authorize.js';
import {
  createFinancialRecordValidators,
  updateFinancialRecordValidators,
  listFinancialRecordValidators,
  idParamValidator,
} from '../validators/financialRecord.validators.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  requireAnalystOrAdmin,
  listFinancialRecordValidators,
  validateRequest,
  financialRecordController.list
);

router.get(
  '/:id',
  requireAnalystOrAdmin,
  ...idParamValidator,
  validateRequest,
  financialRecordController.getOne
);

router.post(
  '/',
  requireAdmin,
  createFinancialRecordValidators,
  validateRequest,
  financialRecordController.create
);

router.patch(
  '/:id',
  requireAdmin,
  updateFinancialRecordValidators,
  validateRequest,
  financialRecordController.update
);

router.delete(
  '/:id',
  requireAdmin,
  ...idParamValidator,
  validateRequest,
  financialRecordController.remove
);

export default router;
