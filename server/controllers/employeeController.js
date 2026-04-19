import User from '../models/User.js';
import Attendance from '../models/Attendance.js';
import { format } from 'date-fns';

export const getEmployees = async (req, res) => {
  try {
    const employees = await User.find({ role: 'Employee' }).select('-password');
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateEmployee = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Employee not found' });

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.workRole = req.body.workRole || user.workRole;
    user.workLocation = req.body.workLocation || user.workLocation;
    user.salary = req.body.salary || user.salary;

    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteEmployee = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Employee not found' });

    await user.deleteOne();
    res.json({ message: 'Employee removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStats = async (req, res) => {
  try {
    const today = format(new Date(), 'yyyy-MM-dd');
    
    const [totalEmployees, todayAttendance] = await Promise.all([
      User.countDocuments({ role: 'Employee' }),
      Attendance.find({ date: today })
    ]);

    const presentToday = todayAttendance.length;
    const lateToday = todayAttendance.filter(a => a.status === 'Late').length;
    
    const totalHours = todayAttendance.reduce((acc, curr) => acc + (curr.totalHours || 0), 0);
    const avgHours = presentToday > 0 ? (totalHours / presentToday).toFixed(1) : 0;

    res.json({
      totalEmployees,
      presentToday,
      lateToday,
      avgHours
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
