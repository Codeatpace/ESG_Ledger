import express from 'express';
import {
  createRecordController,
  updateRecordController,
  submitRecordController,
  reviewRecordController,
  getRecordsController,
  getRecordByIdController
} from '../controllers/recordController.js';
import {
  getHistoryController,
  verifyHistoryController
} from '../controllers/auditController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate, validateQuery } from '../middleware/validator.js';
import {
  createRecordSchema,
  updateRecordSchema,
  reviewRecordSchema,
  recordQuerySchema
} from '../validators/recordValidator.js';

const router = express.Router();

// All record routes require authentication
router.use(authenticate);

// Create record (makers only)
router.post('/', authorize('maker'), validate(createRecordSchema), createRecordController);

// List records with filters
router.get('/', validateQuery(recordQuerySchema), getRecordsController);

// Get single record
router.get('/:id', getRecordByIdController);

// Update record (makers only, draft/rejected only)
router.put('/:id', authorize('maker'), validate(updateRecordSchema), updateRecordController);

// Submit record (makers only)
router.patch('/:id/submit', authorize('maker'), submitRecordController);

// Review record (checkers only)
router.patch('/:id/review', authorize('checker'), validate(reviewRecordSchema), reviewRecordController);

// Get audit history
router.get('/:id/history', getHistoryController);

// Verify audit chain
router.get('/:id/verify-history', verifyHistoryController);

export default router;
