import express from 'express';
import { createShift, getAllShifts, assignShift } from '../controllers/shiftController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, admin, createShift);
router.get('/', protect, getAllShifts);
router.post('/assign', protect, admin, assignShift);

export default router;
