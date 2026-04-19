import express from 'express';
import { getEmployeeProductivity } from '../controllers/productivityController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/:userId', protect, getEmployeeProductivity);

export default router;
