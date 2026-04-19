import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import employeeRoutes from './routes/employeeRoutes.js';
import leaveRoutes from './routes/leaveRoutes.js';
import shiftRoutes from './routes/shiftRoutes.js';
import payrollRoutes from './routes/payrollRoutes.js';
import productivityRoutes from './routes/productivityRoutes.js';
import { initCronJobs } from './services/cronJobs.js';

import { createServer } from 'http';
import { Server } from 'socket.io';

dotenv.config({ override: true });

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: [
      "http://localhost:5173", "http://localhost:5174", "http://localhost:5177", "http://localhost:5178",
      "http://127.0.0.1:5173", "http://127.0.0.1:5174", "http://127.0.0.1:5177", "http://127.0.0.1:5178"
    ],
    credentials: true
  }
});

// Make io globally accessible via req
app.use((req, res, next) => {
  req.io = io;
  next();
});

io.on('connection', (socket) => {
  console.log('✔ Socket Client Connected:', socket.id);
  socket.on('disconnect', () => console.log('✖ Socket Client Disconnected'));
});

initCronJobs();

// Middleware
app.use(cors({
  origin: [
    'http://localhost:5173', 
    'http://localhost:5174', 
    'http://localhost:5177', 
    'http://localhost:5178',
    'http://127.0.0.1:5173', 
    'http://127.0.0.1:5174',
    'http://127.0.0.1:5177', 
    'http://127.0.0.1:5178'
  ],
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// DB Health Check Middleware
app.use((req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ 
      message: 'Database is currently offline. Please ensure MongoDB is running.',
      error: 'DB_CONNECTION_LOST'
    });
  }
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/payroll', payrollRoutes);
app.use('/api/productivity', productivityRoutes);

app.get('/', (req, res) => {
  res.send('AttendX API is running...');
});

// Database Connection
// Database Connection
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/attendx';

import User from './models/User.js';

const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ role: 'Admin' });
    if (!adminExists) {
      await User.create({
        name: 'Default Admin',
        email: 'admin@attendx.com',
        password: 'admin123',
        role: 'Admin',
        workRole: 'Administrator'
      });
      console.log('✔ Default admin account created: admin@attendx.com / admin123');
    }
  } catch (err) {
    console.error('Seeding Error:', err.message);
  }
};

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✔ MongoDB Connected');
    seedAdmin();
  })
  .catch(err => {
    console.error('✘ Database Connection Error:', err.message);
    console.log('⚠ Running in limited mode without database.');
  });

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 AttendX Server running on port ${PORT}`);
});
