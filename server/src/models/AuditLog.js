import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  recordId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Record',
    required: true
  },
  action: {
    type: String,
    required: [true, 'Action is required'],
    enum: ['CREATE', 'UPDATE', 'SUBMIT', 'APPROVE', 'REJECT']
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  // Previous hash in the chain for this record
  prevHash: {
    type: String,
    default: '' // Empty string for first entry
  },
  // Hash of this entry: sha256(recordId + action + userId + details + prevHash)
  hash: {
    type: String,
    required: [true, 'Hash is required'],
    unique: true
  }
}, {
  timestamps: true
});

// Index for retrieving audit trail for a specific record
// Sorted by createdAt to maintain chain order
auditLogSchema.index({ recordId: 1, createdAt: 1 });

// Index for verifying chain integrity
auditLogSchema.index({ recordId: 1, hash: 1 });

// Prevent updates to audit logs (append-only)
auditLogSchema.pre('save', function(next) {
  if (this.isModified('hash') && !this.isNew) {
    return next(new Error('Audit logs cannot be modified'));
  }
  next();
});

// Prevent deletion of audit logs
auditLogSchema.pre('deleteOne', function(next) {
  return next(new Error('Audit logs cannot be deleted'));
});

auditLogSchema.pre('deleteMany', function(next) {
  return next(new Error('Audit logs cannot be deleted'));
});

export default mongoose.model('AuditLog', auditLogSchema);
