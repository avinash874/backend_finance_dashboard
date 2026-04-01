import mongoose from 'mongoose';
import { FinancialRecord } from '../models/FinancialRecord.js';
import { RECORD_TYPES } from '../constants/recordTypes.js';
import { ROLES } from '../constants/roles.js';

/**
 * @param {{ role: string; userId: string }} actor
 * @param {{ dateFrom?: string; dateTo?: string }} range
 */
function matchStage(actor, range) {
  const base =
    actor.role === ROLES.ADMIN
      ? {}
      : { createdBy: new mongoose.Types.ObjectId(actor.userId) };

  const dateFilter = {};
  if (range.dateFrom) dateFilter.$gte = new Date(range.dateFrom);
  if (range.dateTo) dateFilter.$lte = new Date(range.dateTo);
  if (Object.keys(dateFilter).length) {
    return { ...base, date: dateFilter };
  }
  return base;
}

export async function getSummary(actor, range = {}) {
  const match = matchStage(actor, range);
  const [agg] = await FinancialRecord.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalIncome: {
          $sum: { $cond: [{ $eq: ['$type', RECORD_TYPES.INCOME] }, '$amount', 0] },
        },
        totalExpenses: {
          $sum: { $cond: [{ $eq: ['$type', RECORD_TYPES.EXPENSE] }, '$amount', 0] },
        },
      },
    },
  ]);

  const totalIncome = agg?.totalIncome ?? 0;
  const totalExpenses = agg?.totalExpenses ?? 0;
  const netBalance = totalIncome - totalExpenses;

  const byCategory = await FinancialRecord.aggregate([
    { $match: match },
    {
      $group: {
        _id: { category: '$category', type: '$type' },
        total: { $sum: '$amount' },
      },
    },
    { $sort: { '_id.category': 1 } },
  ]);

  const categoryTotals = byCategory.map((c) => ({
    category: c._id.category,
    type: c._id.type,
    total: c.total,
  }));

  return {
    totalIncome,
    totalExpenses,
    netBalance,
    categoryTotals,
    scope: actor.role === ROLES.ADMIN ? 'organization' : 'personal',
  };
}

/**
 * @param {'week' | 'month'} granularity
 */
export async function getTrends(actor, { granularity = 'month', dateFrom, dateTo } = {}) {
  const match = matchStage(actor, { dateFrom, dateTo });
  const dateField = '$date';
  let groupId;

  if (granularity === 'week') {
    groupId = {
      year: { $isoWeekYear: dateField },
      week: { $isoWeek: dateField },
    };
  } else {
    groupId = {
      year: { $year: dateField },
      month: { $month: dateField },
    };
  }

  const trends = await FinancialRecord.aggregate([
    { $match: match },
    {
      $group: {
        _id: groupId,
        income: {
          $sum: { $cond: [{ $eq: ['$type', RECORD_TYPES.INCOME] }, '$amount', 0] },
        },
        expense: {
          $sum: { $cond: [{ $eq: ['$type', RECORD_TYPES.EXPENSE] }, '$amount', 0] },
        },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.week': 1 } },
  ]);

  return {
    granularity,
    points: trends.map((t) => ({
      period: t._id,
      income: t.income,
      expense: t.expense,
      net: t.income - t.expense,
    })),
    scope: actor.role === ROLES.ADMIN ? 'organization' : 'personal',
  };
}

export async function getRecentActivity(actor, limit = 10) {
  const match = matchStage(actor, {});
  const items = await FinancialRecord.find(match)
    .sort({ date: -1, createdAt: -1 })
    .limit(limit)
    .select('amount type category date notes createdAt')
    .lean();

  return {
    items: items.map((r) => ({
      id: r._id.toString(),
      amount: r.amount,
      type: r.type,
      category: r.category,
      date: r.date,
      notes: r.notes,
      createdAt: r.createdAt,
    })),
    scope: actor.role === ROLES.ADMIN ? 'organization' : 'personal',
  };
}
