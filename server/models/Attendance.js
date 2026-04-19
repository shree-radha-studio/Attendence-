import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true }, // Format: YYYY-MM-DD
  checkIn: {
    time: { type: Date },
    location: {
      latitude: { type: Number },
      longitude: { type: Number }
    },
    selfie: { type: String }, // URL or Base64 mockup
    status: { type: String, enum: ['On-site', 'Off-site'] }
  },
  checkOut: {
    time: { type: Date },
    location: {
      latitude: { type: Number },
      longitude: { type: Number }
    }
  },
  totalHours: { type: Number, default: 0 },
  overtimeHours: { type: Number, default: 0 },
  shift: { type: mongoose.Schema.Types.ObjectId, ref: 'Shift' },
  status: { type: String, enum: ['Present', 'Late', 'Absent', 'On Leave'], default: 'Absent' },
  logs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'LocationLog' }]
});

attendanceSchema.index({ user: 1, date: 1 }, { unique: true });

export default mongoose.model('Attendance', attendanceSchema);
