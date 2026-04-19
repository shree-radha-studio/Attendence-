import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, LogIn } from 'lucide-react';
import { authService } from '../../services/api';
import toast from 'react-hot-toast';

const Login = ({ setUser }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const loginPromise = authService.login({ email, password });

    toast.promise(loginPromise, {
      loading: 'Authenticating...',
      success: (res) => {
        if (res.data.token) {
          localStorage.setItem('token', res.data.token);
        }
        setUser(res.data);
        return 'Welcome back!';
      },
      error: (err) => err.response?.data?.message || 'Login failed'
    }).finally(() => setLoading(false));
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-primary overflow-hidden relative">
      {/* Background Orbs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full mx-4"
      >
        <div className="glass-card p-10 relative z-10">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-primary bg-opacity-10 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-inner">
              <span className="text-primary font-black text-4xl">X</span>
            </div>
            <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Shree Radha AttendX</h1>
            <p className="text-gray-500 mt-2 font-medium">Smart Attendance System</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={20} />
                <input 
                  type="email" 
                  className="input-field pl-12" 
                  placeholder="name@company.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={20} />
                <input 
                  type="password" 
                  className="input-field pl-12" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>



            <button 
              type="submit" 
              disabled={loading}
              className="w-full btn-primary h-14 flex items-center justify-center gap-3 text-lg font-bold disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : (
                <>
                  <LogIn size={22} />
                  Login to Portal
                </>
              )}
            </button>
          </form>

          <p className="text-center mt-8 text-sm text-gray-500">
            Powered by Shree Radha Enterprise
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
