import zod from 'zod';

export const createRecordSchema = zod.object({
  site: zod.string().min(1, 'Site is required'),
  month: zod.string().regex(/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format'),
  activityValue: zod.number().min(0, 'Activity value must be non-negative'),
  unit: zod.string().min(1, 'Unit is required'),
  scope: zod.number().int().min(1).max(3, 'Scope must be 1, 2, or 3'),
  factorId: zod.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid factor ID format')
});

export const updateRecordSchema = zod.object({
  site: zod.string().min(1, 'Site is required').optional(),
  month: zod.string().regex(/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format').optional(),
  activityValue: zod.number().min(0, 'Activity value must be non-negative').optional(),
  factorId: zod.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid factor ID format').optional()
}).refine(data => Object.keys(data).length > 0, 'At least one field must be provided');

export const reviewRecordSchema = zod.object({
  action: zod.enum(['approve', 'reject'], 'Action must be approve or reject'),
  comment: zod.string().optional()
}).refine(data => {
  if (data.action === 'reject' && !data.comment) {
    return false;
  }
  return true;
}, {
  message: 'Comment is required for rejection',
  path: ['comment']
});

export const recordQuerySchema = zod.object({
  status: zod.string().optional(),
  site: zod.string().optional(),
  month: zod.string().optional(),
  page: zod.string().optional(),
  limit: zod.string().optional()
});
