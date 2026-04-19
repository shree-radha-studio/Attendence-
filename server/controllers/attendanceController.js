import Attendance from '../models/Attendance.js';
import LocationLog from '../models/LocationLog.js';
import User from '../models/User.js';
import { differenceInHours, format, subDays, eachDayOfInterval } from 'date-fns';

const OFFICE_LATE_TIME = '09:30';

// Haversine distance helper (returns meters)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // metres
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

import Shift from '../models/Shift.js';

export const checkIn = async (req, res) => {
  const { latitude, longitude } = req.body;
  const date = format(new Date(), 'yyyy-MM-dd');
  const selfiePath = req.file ? req.file.path : null;

  try {
    const user = await User.findById(req.user._id).populate('shift');
    let attendance = await Attendance.findOne({ user: req.user._id, date });
    
    if (attendance && attendance.checkIn.time) {
      return res.status(400).json({ message: 'Already checked in today' });
    }

    // SaaS Logic: Shift Validation
    const now = new Date();
    let attendanceStatus = 'Present';
    
    if (user.shift) {
      const [sHours, sMinutes] = user.shift.startTime.split(':');
      const shiftStart = new Date();
      shiftStart.setHours(parseInt(sHours), parseInt(sMinutes), 0, 0);
      
      const graceTime = new Date(shiftStart.getTime() + (user.shift.gracePeriod || 15) * 60000);
      if (now > graceTime) {
        attendanceStatus = 'Late';
      }
    }

    // Geo-fencing Check
    let locationStatus = 'On-site';
    if (user.workLocation && user.workLocation.latitude) {
      const dist = calculateDistance(latitude, longitude, user.workLocation.latitude, user.workLocation.longitude);
      if (dist > (user.workLocation.radius || 100)) {
        locationStatus = 'Off-site';
      }
    }

    const attendanceData = {
      user: req.user._id,
      date,
      checkIn: { 
        time: now, 
        location: { latitude, longitude }, 
        selfie: selfiePath,
        status: locationStatus
      },
      shift: user.shift?._id,
      status: attendanceStatus
    };

    if (!attendance) {
      attendance = new Attendance(attendanceData);
    } else {
      Object.assign(attendance, attendanceData);
    }

    await attendance.save();

    // Real-time Update
    req.io.emit('attendance_update', {
      type: 'check-in',
      user: { name: user.name, role: user.workRole },
      status: attendanceStatus,
      time: now
    });

    res.status(200).json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const checkOut = async (req, res) => {
  const { latitude, longitude } = req.body;
  const date = format(new Date(), 'yyyy-MM-dd');

  try {
    const user = await User.findById(req.user._id).populate('shift');
    const attendance = await Attendance.findOne({ 
      user: req.user._id, 
      date 
    }).sort({ created_at: -1 });

    if (!attendance || !attendance.checkIn.time) {
      return res.status(400).json({ message: 'No active work session found' });
    }

    if (attendance.checkOut?.time) {
      return res.status(400).json({ message: 'Already checked out today' });
    }

    const now = new Date();
    attendance.checkOut = { time: now, location: { latitude, longitude } };
    
    // Hour Calculation
    const diffMs = now - attendance.checkIn.time;
    const hours = parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2));
    attendance.totalHours = hours;

    // Overtime Logic (Anything > 8 hours or outside shift)
    if (hours > 8) {
      attendance.overtimeHours = parseFloat((hours - 8).toFixed(2));
    }

    await attendance.save();

    // Real-time Update
    req.io.emit('attendance_update', {
      type: 'check-out',
      user: { name: user.name },
      hours: hours,
      time: now
    });

    res.status(200).json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find({ user: req.user._id }).sort({ date: -1 });
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllAttendance = async (req, res) => {
  try {
    const { date, userId } = req.query;
    const filter = {};
    if (date) filter.date = date;
    if (userId) filter.user = userId;

    const attendance = await Attendance.find(filter).populate('user', 'name email workRole').sort({ date: -1 });
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addLocationLog = async (req, res) => {
  const { latitude, longitude } = req.body;
  const date = format(new Date(), 'yyyy-MM-dd');

  try {
    const attendance = await Attendance.findOne({ user: req.user._id, date });
    const log = await LocationLog.create({
      user: req.user._id,
      attendance: attendance?._id,
      latitude,
      longitude
    });

    if (attendance) {
      attendance.logs.push(log._id);
      await attendance.save();
    }

    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAnalytics = async (req, res) => {
  try {
    const end = new Date();
    const start = subDays(end, 6);
    const days = eachDayOfInterval({ start, end });

    const analytics = await Promise.all(days.map(async (day) => {
      const dateStr = format(day, 'yyyy-MM-dd');
      const present = await Attendance.countDocuments({ date: dateStr, status: 'Present' });
      const late = await Attendance.countDocuments({ date: dateStr, status: 'Late' });
      return { 
        name: format(day, 'EEE'), 
        present, 
        late, 
        date: dateStr 
      };
    }));

    res.json(analytics);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
