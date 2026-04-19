import express from 'express';
import { body, validationResult } from 'express-validator';
import { login, register, getProfile, logout, setup2FA, verify2FA } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
};

router.post('/register', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('name').notEmpty().withMessage('Name is required'),
], validate, register);

router.post('/login', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
], validate, login);

router.post('/logout', logout);
router.get('/profile', protect, getProfile);
router.post('/setup-2fa', protect, setup2FA);
router.post('/verify-2fa', protect, verify2FA);

export default router;
