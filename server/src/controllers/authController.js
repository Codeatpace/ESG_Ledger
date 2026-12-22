import { login } from '../services/authService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const loginController = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await login(email, password);
  
  res.json({
    success: true,
    data: result
  });
});
