import express from 'express';
import { applyLeave, getMyLeaves, getAllLeaves, updateLeaveStatus } from '../controllers/leaveController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, applyLeave);
router.get('/my', protect, getMyLeaves);
router.get('/all', protect, admin, getAllLeaves);
router.put('/:id', protect, admin, updateLeaveStatus);

export default router;
