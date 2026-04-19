import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { authService } from '../../services/api';
import { Mail, Lock, User, Briefcase, LogIn } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

import toast from 'react-hot-toast';

const Register = ({ setUser }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Employee'
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const registerPromise = authService.register(formData);

    toast.promise(registerPromise, {
      loading: 'Creating your enterprise account...',
      success: (res) => {
        setUser(res.data);
        navigate('/');
        return 'Welcome to AttendX!';
      },
      error: (err) => err.response?.data?.message || 'Registration failed'
    }).finally(() => setLoading(false));
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-primary overflow-hidden relative">
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full mx-4"
      >
        <div className="glass-card p-10 relative z-10">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Join AttendX</h1>
            <p className="text-gray-500 mt-2 font-medium">Create your workforce account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="text" 
                  className="input-field pl-12" 
                  placeholder="John Doe" 
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="email" 
                  className="input-field pl-12" 
                  placeholder="name@company.com" 
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="password" 
                  className="input-field pl-12" 
                  placeholder="••••••••" 
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Account Role</label>
              <div className="relative group">
                <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <select 
                  className="input-field pl-12"
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                >
                  <option value="Employee">Employee</option>
                  <option value="Admin">Admin / Owner</option>
                </select>
              </div>
            </div>



            <button 
              type="submit" 
              disabled={loading}
              className="w-full btn-primary h-14 font-bold disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : 'Register Now'}
            </button>
          </form>

          <p className="text-center mt-8 text-sm text-gray-500">
            Already have an account? <Link to="/login" className="text-primary font-bold hover:underline">Login here</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
