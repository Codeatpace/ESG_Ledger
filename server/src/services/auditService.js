import { AuditLog } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import crypto from 'crypto';

// Generate hash for verification
const generateHash = (recordId, action, userId, details, prevHash) => {
  const data = `${recordId}${action}${userId}${JSON.stringify(details)}${prevHash}`;
  return crypto.createHash('sha256').update(data).digest('hex');
};

export const getRecordHistory = async (recordId) => {
  const logs = await AuditLog.find({ recordId })
    .populate('userId', 'name email')
    .sort({ createdAt: 1 });
  
  return logs;
};

export const verifyChain = async (recordId) => {
  const logs = await AuditLog.find({ recordId }).sort({ createdAt: 1 });
  
  if (logs.length === 0) {
    return { valid: true, message: 'No audit logs found' };
  }
  
  let prevHash = '';
  
  for (const log of logs) {
    const expectedHash = generateHash(
      recordId,
      log.action,
      log.userId.toString(),
      log.details,
      prevHash
    );
    
    if (log.hash !== expectedHash) {
      return {
        valid: false,
        message: 'Tampered entry detected',
        tamperedLog: {
          _id: log._id,
          action: log.action,
          createdAt: log.createdAt,
          expectedHash,
          actualHash: log.hash
        }
      };
    }
    
    prevHash = log.hash;
  }
  
  return { valid: true, message: 'Audit chain is intact' };
};
