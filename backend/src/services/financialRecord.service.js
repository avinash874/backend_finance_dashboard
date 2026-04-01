import { FinancialRecord } from '../models/FinancialRecord.js';
import { ROLES } from '../constants/roles.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * @param {{ role: string; userId: string }} actor
 */
function scopeFilter(actor) {
  if (actor.role === ROLES.ADMIN) {
    return {};
  }
  return { createdBy: actor.userId };
}

/**
 * @param {import('mongoose').Types.ObjectId} id
 * @param {{ role: string; userId: string }} actor
 */
async function findRecordOrThrow(id, actor) {
  const filter = { _id: id, ...scopeFilter(actor) };
  const doc = await FinancialRecord.findOne(filter).populate('createdBy', 'name email');
  if (!doc) {
    throw new ApiError(404, 'Financial record not found');
  }
  return doc;
}

function toDTO(doc) {
  const o = doc.toObject ? doc.toObject() : doc;
  return {
    id: o._id.toString(),
    amount: o.amount,
    type: o.type,
    category: o.category,
    date: o.date,
    notes: o.notes,
    createdBy: o.createdBy
      ? typeof o.createdBy === 'object'
        ? { id: o.createdBy._id?.toString?.() ?? o.createdBy, name: o.createdBy.name, email: o.createdBy.email }
        : o.createdBy.toString()
      : undefined,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
}

export async function createRecord(actor, payload) {
  const doc = await FinancialRecord.create({
    ...payload,
    date: new Date(payload.date),
    createdBy: actor.userId,
  });
  await doc.populate('createdBy', 'name email');
  return toDTO(doc);
}

export async function getRecordById(actor, id) {
  const doc = await findRecordOrThrow(id, actor);
  return toDTO(doc);
}

export async function listRecords(actor, query) {
  const filter = { ...scopeFilter(actor) };
  if (query.type) filter.type = query.type;
  if (query.category) filter.category = new RegExp(`^${escapeRegex(query.category)}$`, 'i');
  if (query.dateFrom || query.dateTo) {
    filter.date = {};
    if (query.dateFrom) filter.date.$gte = new Date(query.dateFrom);
    if (query.dateTo) filter.date.$lte = new Date(query.dateTo);
  }

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(Math.max(1, Number(query.limit) || 20), 100);
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    FinancialRecord.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit)
      .populate('createdBy', 'name email')
      .exec(),
    FinancialRecord.countDocuments(filter),
  ]);

  return {
    data: items.map(toDTO),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
}

export async function updateRecord(actor, id, payload) {
  const doc = await findRecordOrThrow(id, actor);
  if (payload.amount !== undefined) doc.amount = payload.amount;
  if (payload.type !== undefined) doc.type = payload.type;
  if (payload.category !== undefined) doc.category = payload.category;
  if (payload.date !== undefined) doc.date = new Date(payload.date);
  if (payload.notes !== undefined) doc.notes = payload.notes;
  await doc.save();
  await doc.populate('createdBy', 'name email');
  return toDTO(doc);
}

export async function deleteRecord(actor, id) {
  const doc = await findRecordOrThrow(id, actor);
  await doc.deleteOne();
  return { id: id.toString(), deleted: true };
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
