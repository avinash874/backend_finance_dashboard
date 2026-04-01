import { body, param } from 'express-validator';
import { ROLE_VALUES } from '../constants/roles.js';
import { USER_STATUS_VALUES } from '../constants/userStatus.js';

export const updateUserValidators = [
  param('id').isMongoId().withMessage('Invalid user id'),
  body('role').optional().isIn(ROLE_VALUES),
  body('status').optional().isIn(USER_STATUS_VALUES),
  body().custom((_value, { req }) => {
    if (req.body.role === undefined && req.body.status === undefined) {
      throw new Error('At least one of role or status must be provided');
    }
    return true;
  }),
];
