import * as financialRecordService from '../services/financialRecord.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function actorFromReq(req) {
  return { role: req.user.role, userId: req.user._id.toString() };
}

export const create = asyncHandler(async (req, res) => {
  const data = await financialRecordService.createRecord(actorFromReq(req), req.body);
  res.status(201).json({ success: true, data });
});

export const getOne = asyncHandler(async (req, res) => {
  const data = await financialRecordService.getRecordById(actorFromReq(req), req.params.id);
  res.json({ success: true, data });
});

export const list = asyncHandler(async (req, res) => {
  const q = {
    type: req.query.type,
    category: req.query.category,
    dateFrom: req.query.dateFrom,
    dateTo: req.query.dateTo,
    page: req.query.page,
    limit: req.query.limit,
  };
  const result = await financialRecordService.listRecords(actorFromReq(req), q);
  res.json({ success: true, ...result });
});

export const update = asyncHandler(async (req, res) => {
  const data = await financialRecordService.updateRecord(actorFromReq(req), req.params.id, req.body);
  res.json({ success: true, data });
});

export const remove = asyncHandler(async (req, res) => {
  const data = await financialRecordService.deleteRecord(actorFromReq(req), req.params.id);
  res.json({ success: true, data });
});
