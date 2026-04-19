import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['Admin', 'Employee'], default: 'Employee' },
  dob: { type: Date },
  workRole: { type: String },
  workLocation: {
    address: { type: String },
    latitude: { type: Number },
    longitude: { type: Number },
    radius: { type: Number, default: 100 } // Geo-fencing radius in meters
  },
  shift: { type: mongoose.Schema.Types.ObjectId, ref: 'Shift' },
  twoFactorSecret: { type: String },
  is2FAEnabled: { type: Boolean, default: false },
  salary: { type: Number, default: 0 }, // Hourly rate
  created_at: { type: Date, default: Date.now }
});

userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('User', userSchema);
