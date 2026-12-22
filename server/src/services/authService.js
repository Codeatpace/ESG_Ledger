import bcrypt from 'bcrypt';
import { User } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { generateToken } from '../utils/jwt.js';

export const login = async (email, password) => {
  const user = await User.findOne({ email });
  
  // Generic error message to prevent email enumeration
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }
  
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  
  if (!isPasswordValid) {
    throw new AppError('Invalid credentials', 401);
  }
  
  const token = generateToken(user._id, user.role);
  
  return {
    user: user.toJSON(),
    token
  };
};
