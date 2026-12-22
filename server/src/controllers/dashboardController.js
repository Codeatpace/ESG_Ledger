import { getDashboardSummary } from '../services/dashboardService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardSummaryController = asyncHandler(async (req, res) => {
  const summary = await getDashboardSummary();
  
  res.json({
    success: true,
    data: summary
  });
});
