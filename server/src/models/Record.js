import mongoose from 'mongoose';

const recordSchema = new mongoose.Schema({
  site: {
    type: String,
    required: [true, 'Site is required'],
    trim: true
  },
  month: {
    type: String,
    required: [true, 'Month is required'],
    // Format: YYYY-MM
    match: /^\d{4}-\d{2}$/
  },
  activityValue: {
    type: Number,
    required: [true, 'Activity value is required'],
    min: 0
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    trim: true
  },
  scope: {
    type: Number,
    enum: [1, 2, 3],
    required: [true, 'Scope is required']
  },
  // Snapshot of emission factor at record creation
  // Ensures factor updates don't change historical records
  factorSnapshot: {
    factorId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    value: {
      type: Number,
      required: true
    },
    source: {
      type: String,
      required: true
    },
    year: {
      type: Number,
      required: true
    }
  },
  emissionsTco2e: {
    type: Number,
    required: [true, 'Emissions calculation is required'],
    min: 0
  },
  status: {
    type: String,
    enum: ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'],
    default: 'DRAFT'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewComment: {
    type: String,
    trim: true
  },
  wasRejected: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Compound index for record listing: status + site + month
// Supports dashboard filtering and maker/checker views
recordSchema.index({ status: 1, site: 1, month: 1 });

// Index for user's own records view
recordSchema.index({ createdBy: 1, status: 1, createdAt: -1 });

// Index for review queue: SUBMITTED records sorted by submission time
recordSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Record', recordSchema);
