import {
  createRecord,
  updateRecord,
  submitRecord,
  reviewRecord,
  getRecords,
  getRecordById
} from '../services/recordService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createRecordController = asyncHandler(async (req, res) => {
  const record = await createRecord(req.body, req.user._id);
  
  res.status(201).json({
    success: true,
    data: record
  });
});

export const updateRecordController = asyncHandler(async (req, res) => {
  const record = await updateRecord(req.params.id, req.body, req.user._id);
  
  res.json({
    success: true,
    data: record
  });
});

export const submitRecordController = asyncHandler(async (req, res) => {
  const record = await submitRecord(req.params.id, req.user._id);
  
  res.json({
    success: true,
    data: record
  });
});

export const reviewRecordController = asyncHandler(async (req, res) => {
  const { action, comment } = req.body;
  const record = await reviewRecord(req.params.id, req.user._id, action, comment);
  
  res.json({
    success: true,
    data: record
  });
});

export const getRecordsController = asyncHandler(async (req, res) => {
  const result = await getRecords(req.query, req.user);
  
  res.json({
    success: true,
    data: result
  });
});

export const getRecordByIdController = asyncHandler(async (req, res) => {
  const record = await getRecordById(req.params.id);
  
  res.json({
    success: true,
    data: record
  });
});
