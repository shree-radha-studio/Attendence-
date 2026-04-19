import mongoose from 'mongoose';

const payrollSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  month: { type: Number, required: true }, // 1-12
  year: { type: Number, required: true },
  baseSalary: { type: Number, required: true },
  calculatedSalary: { type: Number, required: true },
  totalHours: { type: Number, default: 0 },
  overtimeHours: { type: Number, default: 0 },
  lateDeductions: { type: Number, default: 0 },
  status: { type: String, enum: ['Draft', 'Processed', 'Paid'], default: 'Draft' },
  generated_at: { type: Date, default: Date.now }
});

payrollSchema.index({ user: 1, month: 1, year: 1 }, { unique: true });

export default mongoose.model('Payroll', payrollSchema);
