import express from 'express';
import { getEmployees, updateEmployee, deleteEmployee, getStats } from '../controllers/employeeController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, admin, getEmployees);
router.get('/stats', protect, admin, getStats);
router.put('/:id', protect, admin, updateEmployee);
router.delete('/:id', protect, admin, deleteEmployee);

export default router;
