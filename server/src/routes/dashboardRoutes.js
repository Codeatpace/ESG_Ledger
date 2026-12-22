import express from 'express';
import { getDashboardSummaryController } from '../controllers/dashboardController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/summary', getDashboardSummaryController);

export default router;
