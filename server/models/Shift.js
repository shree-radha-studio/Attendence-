import mongoose from 'mongoose';

const shiftSchema = new mongoose.Schema({
  name: { type: String, required: true, enum: ['Morning', 'Evening', 'Night', 'Custom'] },
  startTime: { type: String, required: true }, // HH:mm
  endTime: { type: String, required: true }, // HH:mm
  gracePeriod: { type: Number, default: 15 }, // Minutes before considered late
  workDays: [{ type: String, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] }],
  created_at: { type: Date, default: Date.now }
});

export default mongoose.model('Shift', shiftSchema);
