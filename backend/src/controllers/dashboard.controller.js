import * as dashboardService from '../services/dashboard.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function actorFromReq(req) {
  return { role: req.user.role, userId: req.user._id.toString() };
}

export const summary = asyncHandler(async (req, res) => {
  const data = await dashboardService.getSummary(actorFromReq(req), {
    dateFrom: req.query.dateFrom,
    dateTo: req.query.dateTo,
  });
  res.json({ success: true, data });
});

export const trends = asyncHandler(async (req, res) => {
  const data = await dashboardService.getTrends(actorFromReq(req), {
    granularity: req.query.granularity ?? 'month',
    dateFrom: req.query.dateFrom,
    dateTo: req.query.dateTo,
  });
  res.json({ success: true, data });
});

export const recentActivity = asyncHandler(async (req, res) => {
  const limit = req.query.limit ?? 10;
  const data = await dashboardService.getRecentActivity(actorFromReq(req), limit);
  res.json({ success: true, data });
});
