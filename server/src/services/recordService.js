import { Record, EmissionFactor, AuditLog } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import crypto from 'crypto';

// Calculate emissions: tCO2e = activityValue x factor / 1000
const calculateEmissions = (activityValue, factorValue) => {
  return (activityValue * factorValue) / 1000;
};

// Generate hash for audit chain
const generateHash = (recordId, action, userId, details, prevHash) => {
  const data = `${recordId}${action}${userId}${JSON.stringify(details)}${prevHash}`;
  return crypto.createHash('sha256').update(data).digest('hex');
};

// Append audit log entry (append-only)
const appendAuditLog = async (recordId, action, userId, details) => {
  const prevLog = await AuditLog.findOne({ recordId }).sort({ createdAt: -1 });
  const prevHash = prevLog ? prevLog.hash : '';
  const hash = generateHash(recordId, action, userId, details, prevHash);
  
  await AuditLog.create({
    recordId,
    action,
    userId,
    details,
    prevHash,
    hash
  });
};

export const createRecord = async (data, userId) => {
  const { site, month, activityValue, unit, scope, factorId } = data;
  
  // Fetch factor and snapshot it
  const factor = await EmissionFactor.findById(factorId);
  if (!factor) {
    throw new AppError('Emission factor not found', 404);
  }
  
  const emissionsTco2e = calculateEmissions(activityValue, factor.value);
  
  // Create record with factor snapshot
  const record = await Record.create({
    site,
    month,
    activityValue,
    unit,
    scope,
    factorSnapshot: {
      factorId: factor._id,
      name: factor.name,
      value: factor.value,
      source: factor.source,
      year: factor.year
    },
    emissionsTco2e,
    status: 'DRAFT',
    createdBy: userId
  });
  
  // Append audit log
  // Trade-off: Without replica set for transactions, we use ordered writes
  // In production with replica set, this should be a transaction
  await appendAuditLog(
    record._id,
    'CREATE',
    userId,
    { site, month, activityValue, unit, scope, factorId }
  );
  
  return record;
};

export const updateRecord = async (recordId, data, userId) => {
  const record = await Record.findById(recordId);
  if (!record) {
    throw new AppError('Record not found', 404);
  }
  
  // Rule: Only maker can edit their own records
  if (record.createdBy.toString() !== userId.toString()) {
    throw new AppError('You can only edit your own records', 403);
  }
  
  // Rule: Can only edit DRAFT or REJECTED records
  if (record.status === 'SUBMITTED' || record.status === 'APPROVED') {
    throw new AppError('Cannot edit submitted or approved records', 403);
  }
  
  // If factorId changed, fetch new factor and snapshot it
  let factorSnapshot = record.factorSnapshot;
  if (data.factorId && data.factorId !== record.factorSnapshot.factorId.toString()) {
    const factor = await EmissionFactor.findById(data.factorId);
    if (!factor) {
      throw new AppError('Emission factor not found', 404);
    }
    factorSnapshot = {
      factorId: factor._id,
      name: factor.name,
      value: factor.value,
      source: factor.source,
      year: factor.year
    };
  }
  
  // Recalculate emissions if activityValue or factor changed
  const activityValue = data.activityValue !== undefined ? data.activityValue : record.activityValue;
  const emissionsTco2e = calculateEmissions(activityValue, factorSnapshot.value);
  
  // Update with ordered writes for consistency
  // Trade-off: Without replica set for transactions, we use ordered writes
  // In production with replica set, this should be a transaction
  const updateFields = {
    ...data,
    factorSnapshot,
    emissionsTco2e
  };
  
  // Auto-set unit and scope from factor if factorId changed
  if (data.factorId && data.factorId !== record.factorSnapshot.factorId.toString()) {
    updateFields.unit = factorSnapshot.unit;
    updateFields.scope = factorSnapshot.scope;
  } else {
    // Keep existing unit and scope if factor didn't change
    updateFields.unit = record.unit;
    updateFields.scope = record.scope;
  }
  
  const updatedRecord = await Record.findByIdAndUpdate(
    recordId,
    updateFields,
    { new: true }
  );
  
  await appendAuditLog(
    recordId,
    'UPDATE',
    userId,
    data
  );
  
  return updatedRecord;
};

export const submitRecord = async (recordId, userId) => {
  const record = await Record.findById(recordId);
  if (!record) {
    throw new AppError('Record not found', 404);
  }
  
  // Rule: Only maker can submit their own records
  if (record.createdBy.toString() !== userId.toString()) {
    throw new AppError('You can only submit your own records', 403);
  }
  
  // Rule: Can only submit DRAFT or REJECTED records
  if (record.status !== 'DRAFT' && record.status !== 'REJECTED') {
    throw new AppError('Record is not in a submittable state', 409);
  }
  
  const updatedRecord = await Record.findByIdAndUpdate(
    recordId,
    { status: 'SUBMITTED' },
    { new: true }
  );
  
  await appendAuditLog(recordId, 'SUBMIT', userId, {});
  
  return updatedRecord;
};

export const reviewRecord = async (recordId, reviewerId, action, comment) => {
  // Rule: Only checkers can review
  const reviewer = await Record.findById(recordId).populate('createdBy');
  if (!reviewer) {
    throw new AppError('Record not found', 404);
  }
  
  // Rule: Checker cannot review their own record
  if (reviewer.createdBy._id.toString() === reviewerId.toString()) {
    throw new AppError('Cannot review your own record', 403);
  }
  
  // Rule: Rejection requires a comment
  if (action === 'reject' && !comment) {
    throw new AppError('Comment is required for rejection', 400);
  }
  
  // Rule: Atomic review with status check to prevent double-review
  const status = action === 'approve' ? 'APPROVED' : 'REJECTED';
  const updateData = {
    status,
    reviewedBy: reviewerId,
    reviewComment: comment || null
  };
  
  // Set wasRejected flag when rejecting (never unset it)
  if (action === 'reject') {
    updateData.wasRejected = true;
  }
  
  const result = await Record.findOneAndUpdate(
    { _id: recordId, status: 'SUBMITTED', createdBy: { $ne: reviewerId } },
    updateData,
    { new: true }
  );
  
  if (!result) {
    // Determine why it failed
    const record = await Record.findById(recordId);
    if (!record) {
      throw new AppError('Record not found', 404);
    }
    if (record.status !== 'SUBMITTED') {
      throw new AppError('Record is not in SUBMITTED state', 409);
    }
    if (record.createdBy.toString() === reviewerId.toString()) {
      throw new AppError('Cannot review your own record', 403);
    }
    throw new AppError('Record has already been reviewed', 409);
  }
  
  await appendAuditLog(
    recordId,
    action === 'approve' ? 'APPROVE' : 'REJECT',
    reviewerId,
    { comment }
  );
  
  return result;
};

export const getRecords = async (filters, user) => {
  const { status, site, month, page = 1, limit = 20 } = filters;
  
  const query = {};
  
  // Makers see only their own records, checkers see all
  if (user.role === 'maker') {
    query.createdBy = user._id;
  }
  
  if (status) query.status = status;
  if (site) query.site = site;
  if (month) query.month = month;
  
  const skip = (page - 1) * limit;
  
  const [records, total] = await Promise.all([
    Record.find(query)
      .populate('createdBy', 'name email')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Record.countDocuments(query)
  ]);
  
  return {
    records,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  };
};

export const getRecordById = async (recordId) => {
  const record = await Record.findById(recordId)
    .populate('createdBy', 'name email')
    .populate('reviewedBy', 'name email');
  
  if (!record) {
    throw new AppError('Record not found', 404);
  }
  
  return record;
};
