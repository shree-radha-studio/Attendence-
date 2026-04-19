import Payroll from '../models/Payroll.js';
import User from '../models/User.js';
import Attendance from '../models/Attendance.js';

export const generatePayroll = async (req, res) => {
  const { month, year } = req.body;
  try {
    const employees = await User.find({ role: 'Employee' });
    const payrolls = [];

    for (const emp of employees) {
      const attendance = await Attendance.find({
        user: emp._id,
        date: { $regex: `^${year}-${String(month).padStart(2, '0')}` }
      });

      const totalHours = attendance.reduce((sum, record) => sum + record.totalHours, 0);
      const overtimeHours = attendance.reduce((sum, record) => sum + record.overtimeHours, 0);
      const lateEntries = attendance.filter(r => r.status === 'Late').length;
      
      const hourlyRate = emp.salary || 0;
      const lateDeduction = lateEntries * 50; // Mock penalty of $50 per late entry
      const baseSalary = totalHours * hourlyRate;
      const otPay = overtimeHours * (hourlyRate * 1.5);
      const calculatedSalary = baseSalary + otPay - lateDeduction;

      const payroll = await Payroll.findOneAndUpdate(
        { user: emp._id, month, year },
        {
          baseSalary,
          calculatedSalary,
          totalHours,
          overtimeHours,
          lateDeductions: lateDeduction,
          status: 'Draft'
        },
        { upsert: true, new: true }
      );
      payrolls.push(payroll);
    }

    res.json(payrolls);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getMyPayroll = async (req, res) => {
  try {
    const payrolls = await Payroll.find({ user: req.user._id }).sort({ year: -1, month: -1 });
    res.json(payrolls);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
