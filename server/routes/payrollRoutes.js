import express from 'express';
import { generatePayroll, getMyPayroll } from '../controllers/payrollController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.post('/generate', protect, admin, generatePayroll);
router.get('/my', protect, getMyPayroll);

export default router;
