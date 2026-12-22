import express from 'express';
import { loginController } from '../controllers/authController.js';
import { validate } from '../middleware/validator.js';
import { loginSchema } from '../validators/authValidator.js';

const router = express.Router();

router.post('/login', validate(loginSchema), loginController);

export default router;
