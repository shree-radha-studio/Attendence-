import Shift from '../models/Shift.js';
import User from '../models/User.js';

export const createShift = async (req, res) => {
  try {
    const shift = await Shift.create(req.body);
    res.status(201).json(shift);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getAllShifts = async (req, res) => {
  try {
    const shifts = await Shift.find();
    res.json(shifts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const assignShift = async (req, res) => {
  try {
    const { userId, shiftId } = req.body;
    await User.findByIdAndUpdate(userId, { shift: shiftId });
    res.json({ message: 'Shift assigned successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
