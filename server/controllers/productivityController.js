import Attendance from '../models/Attendance.js';
import User from '../models/User.js';

export const getEmployeeProductivity = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);
    
    // Fetch last 30 days of attendance
    const attendance = await Attendance.find({
      user: userId,
      status: { $in: ['Present', 'Late'] }
    }).sort({ date: -1 }).limit(30);

    const totalDays = attendance.length;
    if (totalDays === 0) return res.json({ score: 0, insight: "No recent activity recorded." });

    const totalHours = attendance.reduce((sum, r) => sum + r.totalHours, 0);
    const avgHours = totalHours / totalDays;
    const lateCount = attendance.filter(r => r.status === 'Late').length;
    
    // Core Scoring Logic (SaaS AI Prototype)
    // base_score 100
    // -5 per late entry
    // -2 per hour below 8 hour target
    // +2 per overtime hour
    let score = 80; // Starting baseline
    score -= (lateCount * 5);
    score += (avgHours - 8) * 4; 
    
    score = Math.max(0, Math.min(100, Math.round(score)));

    let insight = "Employee performance is stable.";
    if (score > 85) insight = "Excellent productivity. Employee is highly consistent and engaged.";
    if (score < 60) insight = "Performance declining. High lateness or low working hours detected.";
    if (lateCount > 5) insight += " Action required: High frequency of late check-ins.";

    res.json({
      score,
      avgHours: avgHours.toFixed(1),
      lateCount,
      insight,
      totalSessions: totalDays
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
