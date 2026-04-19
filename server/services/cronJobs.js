import cron from 'node-cron';
import User from '../models/User.js';
import Attendance from '../models/Attendance.js';
import { format, subDays } from 'date-fns';

// Run every day at 11:59 PM
export const initCronJobs = () => {
  cron.schedule('59 23 * * *', async () => {
    console.log('⏳ Running Auto-Absence Detection...');
    const date = format(new Date(), 'yyyy-MM-dd');
    
    try {
      const employees = await User.find({ role: 'Employee' });
      for (const emp of employees) {
        const attendance = await Attendance.findOne({ user: emp._id, date });
        if (!attendance) {
          await Attendance.create({
            user: emp._id,
            date,
            status: 'Absent'
          });
          console.log(`✖ Marked ${emp.name} as Absent for ${date}`);
        }
      }
    } catch (err) {
      console.error('Cron Error:', err);
    }
  });
};
