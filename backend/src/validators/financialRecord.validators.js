import { body, param, query } from 'express-validator';
import { RECORD_TYPE_VALUES } from '../constants/recordTypes.js';

const financialBody = [
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a non-negative number'),
  body('type').isIn(RECORD_TYPE_VALUES).withMessage('Type must be income or expense'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('date').isISO8601().withMessage('Date must be a valid ISO 8601 date'),
  body('notes').optional().isString().trim(),
];

export const createFinancialRecordValidators = [...financialBody];

export const updateFinancialRecordValidators = [
  param('id').isMongoId().withMessage('Invalid record id'),
  body('amount').optional().isFloat({ min: 0 }),
  body('type').optional().isIn(RECORD_TYPE_VALUES),
  body('category').optional().trim().notEmpty(),
  body('date').optional().isISO8601(),
  body('notes').optional().isString().trim(),
  body().custom((_value, { req }) => {
    const b = req.body;
    if (
      b.amount === undefined &&
      b.type === undefined &&
      b.category === undefined &&
      b.date === undefined &&
      b.notes === undefined
    ) {
      throw new Error('At least one field must be provided to update');
    }
    return true;
  }),
];

export const listFinancialRecordValidators = [
  query('type').optional().isIn(RECORD_TYPE_VALUES),
  query('category').optional().trim(),
  query('dateFrom').optional().isISO8601(),
  query('dateTo').optional().isISO8601(),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
];

export const idParamValidator = [param('id').isMongoId().withMessage('Invalid record id')];
