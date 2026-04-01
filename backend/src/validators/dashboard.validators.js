import { query } from 'express-validator';

export const dashboardSummaryValidators = [
  query('dateFrom').optional().isISO8601(),
  query('dateTo').optional().isISO8601(),
];

export const dashboardTrendsValidators = [
  query('granularity').optional().isIn(['week', 'month']),
  query('dateFrom').optional().isISO8601(),
  query('dateTo').optional().isISO8601(),
];

export const recentActivityValidators = [
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
];
