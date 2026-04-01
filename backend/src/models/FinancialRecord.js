import mongoose from 'mongoose';
import { RECORD_TYPES } from '../constants/recordTypes.js';

const financialRecordSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    type: {
      type: String,
      required: [true, 'Type is required'],
      enum: Object.values(RECORD_TYPES),
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      maxlength: [64, 'Category cannot exceed 64 characters'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

financialRecordSchema.index({ createdBy: 1, date: -1 });
financialRecordSchema.index({ createdBy: 1, category: 1 });
financialRecordSchema.index({ createdBy: 1, type: 1 });

export const FinancialRecord = mongoose.model('FinancialRecord', financialRecordSchema);
