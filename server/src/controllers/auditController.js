import { getRecordHistory, verifyChain } from '../services/auditService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getHistoryController = asyncHandler(async (req, res) => {
  const logs = await getRecordHistory(req.params.id);
  
  res.json({
    success: true,
    data: logs
  });
});

export const verifyHistoryController = asyncHandler(async (req, res) => {
  const result = await verifyChain(req.params.id);
  
  res.json({
    success: true,
    data: result
  });
});
