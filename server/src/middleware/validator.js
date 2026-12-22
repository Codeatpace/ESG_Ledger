import { AppError } from '../utils/AppError.js';

export const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    
    if (!result.success) {
      const errors = result.error.errors.map(err => err.message);
      throw new AppError(errors.join(', '), 400);
    }
    
    req.body = result.data;
    next();
  };
};

export const validateQuery = (schema) => {
  return (req, res, next) => {
    // Filter out empty strings from query params before validation
    const filteredQuery = {};
    for (const key in req.query) {
      if (req.query[key] !== '') {
        filteredQuery[key] = req.query[key];
      }
    }
    
    const result = schema.safeParse(filteredQuery);
    
    if (!result.success) {
      const errors = result.error.errors.map(err => err.message);
      throw new AppError(errors.join(', '), 400);
    }
    
    req.query = result.data;
    next();
  };
};
