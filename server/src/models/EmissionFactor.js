import mongoose from 'mongoose';

const emissionFactorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    trim: true
  },
  value: {
    type: Number,
    required: [true, 'Value is required'],
    min: 0
  },
  scope: {
    type: Number,
    enum: [1, 2, 3],
    required: [true, 'Scope is required']
  },
  source: {
    type: String,
    required: [true, 'Source is required'],
    trim: true
  },
  year: {
    type: Number,
    required: [true, 'Year is required'],
    min: 2000,
    max: 2100
  }
}, {
  timestamps: true
});

// Index for filtering by scope
emissionFactorSchema.index({ scope: 1 });

// Index for looking up by name
emissionFactorSchema.index({ name: 1 });

export default mongoose.model('EmissionFactor', emissionFactorSchema);
