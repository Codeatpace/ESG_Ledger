import express from 'express';
import { EmissionFactor } from '../models/index.js';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.get('/', authenticate, asyncHandler(async (req, res) => {
  const factors = await EmissionFactor.find().sort({ scope: 1, name: 1 });
  
  res.json({
    success: true,
    data: factors
  });
}));

export default router;
