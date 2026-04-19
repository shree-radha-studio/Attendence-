import express from 'express';
import multer from 'multer';
import path from 'path';
import { checkIn, checkOut, getMyAttendance, getAllAttendance, addLocationLog, getAnalytics } from '../controllers/attendanceController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/selfies/'),
  filename: (req, file, cb) => cb(null, `${req.user._id}_${Date.now()}.jpg`)
});
const upload = multer({ storage });

router.post('/check-in', protect, upload.single('selfie'), checkIn);
router.post('/check-out', protect, checkOut);
router.post('/log-location', protect, addLocationLog);
router.get('/my', protect, getMyAttendance);
router.get('/all', protect, admin, getAllAttendance);
router.get('/analytics', protect, admin, getAnalytics);

export default router;
