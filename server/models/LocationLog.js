import mongoose from 'mongoose';

const locationLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  attendance: { type: mongoose.Schema.Types.ObjectId, ref: 'Attendance' },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now }
});

export default mongoose.model('LocationLog', locationLogSchema);
