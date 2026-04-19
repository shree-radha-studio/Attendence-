import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  Plus, 
  CheckCircle, 
  XCircle, 
  Clock,
  ClipboardList
} from 'lucide-react';
import { leaveService } from '../../services/api';
import { format } from 'date-fns';

import toast from 'react-hot-toast';

const Leaves = ({ user }) => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    reason: '',
    type: 'Casual'
  });

  useEffect(() => {
    fetchLeaves();
  }, [user]);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const res = user?.role === 'Admin' ? await leaveService.getAll() : await leaveService.getMy();
      if (res?.data) setLeaves(res.data);
    } catch (err) {
      toast.error('Failed to load leave records');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await leaveService.apply(formData);
      toast.success('Leave application submitted');
      setShowForm(false);
      fetchLeaves();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await leaveService.updateStatus(id, status);
      toast.success(`Request ${status}`);
      fetchLeaves();
    } catch (err) {
      toast.error('Status update failed');
    }
  };

  return (
    <div className="space-y-8 fade-in">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Leave Management</h2>
          <p className="text-gray-500 font-medium">Request and track time off applications.</p>
        </div>
        {user.role === 'Employee' && (
          <button 
            onClick={() => setShowForm(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} /> Apply Leave
          </button>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-6">
           {leaves.length === 0 ? (
             <div className="glass-card p-20 text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                   <ClipboardList size={32} />
                </div>
                <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">No leave records found</p>
             </div>
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {leaves.map((leave, idx) => (
                 <motion.div 
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   key={leave._id}
                   className="glass-card p-6"
                 >
                    <div className="flex justify-between items-start mb-4">
                       <span className={`px-3 py-1 bg-opacity-10 text-[10px] font-bold rounded-full uppercase ${
                         leave.type === 'Sick' ? 'bg-danger text-danger' : 
                         leave.type === 'Earned' ? 'bg-primary text-primary' : 
                         'bg-warning text-warning'
                       }`}>{leave.type}</span>
                       <span className={`px-2 py-0.5 text-[10px] font-black uppercase tracking-tighter ${
                         leave.status === 'Approved' ? 'text-success' :
                         leave.status === 'Rejected' ? 'text-danger' :
                         'text-warning'
                       }`}>{leave.status}</span>
                    </div>

                    <div className="flex items-center gap-4 mb-4">
                       <div className="p-3 bg-gray-50 rounded-xl text-gray-400">
                          <Calendar size={20} />
                       </div>
                       <div>
                          <p className="text-sm font-bold text-gray-800">
                            {format(new Date(leave.startDate), 'MMM dd')} - {format(new Date(leave.endDate), 'MMM dd, yyyy')}
                          </p>
                          <p className="text-xs text-gray-500 font-medium">{leave.user?.name || 'Self'}</p>
                       </div>
                    </div>

                    <p className="text-sm text-gray-600 mb-6 font-medium line-clamp-2 italic">"{leave.reason}"</p>

                    {user.role === 'Admin' && leave.status === 'Pending' && (
                      <div className="flex gap-3 pt-4 border-t border-gray-100">
                         <button 
                           onClick={() => handleStatusUpdate(leave._id, 'Approved')}
                           className="flex-1 flex items-center justify-center gap-2 py-2 bg-success bg-opacity-10 text-success text-xs font-bold rounded-xl hover:bg-opacity-20 transition-all"
                         >
                            <CheckCircle size={16} /> Approve
                         </button>
                         <button 
                           onClick={() => handleStatusUpdate(leave._id, 'Rejected')}
                           className="flex-1 flex items-center justify-center gap-2 py-2 bg-danger bg-opacity-10 text-danger text-xs font-bold rounded-xl hover:bg-opacity-20 transition-all"
                         >
                            <XCircle size={16} /> Reject
                         </button>
                      </div>
                    )}
                 </motion.div>
               ))}
             </div>
           )}
        </div>

        <div className="space-y-6">
           <div className="glass-card p-6">
              <h4 className="text-sm font-bold text-gray-800 mb-6 uppercase tracking-wider">Leave Balance</h4>
              <div className="space-y-4">
                 <div className="flex justify-between text-sm">
                    <span className="text-gray-500 font-medium">Earned Leave</span>
                    <span className="text-primary font-bold">12 / 15</span>
                 </div>
                 <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-primary h-full w-[80%]"></div>
                 </div>
                 
                 <div className="flex justify-between text-sm mt-6">
                    <span className="text-gray-500 font-medium">Sick Leave</span>
                    <span className="text-danger font-bold">2 / 10</span>
                 </div>
                 <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-danger h-full w-[20%]"></div>
                 </div>
              </div>
           </div>
        </div>
      </div>

      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
              className="absolute inset-0 bg-primary-dark bg-opacity-40 backdrop-blur-sm"
            ></motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl p-8 max-w-lg w-full relative z-10 shadow-2xl"
            >
              <h3 className="text-2xl font-black text-gray-800 mb-6">Apply for Leave</h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Start Date</label>
                       <input 
                         type="date" 
                         className="input-field" 
                         required
                         onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">End Date</label>
                       <input 
                         type="date" 
                         className="input-field" 
                         required
                         onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                       />
                    </div>
                 </div>
                 
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Leave Type</label>
                    <select 
                      className="input-field"
                      onChange={(e) => setFormData({...formData, type: e.target.value})}
                    >
                       <option>Casual</option>
                       <option>Sick</option>
                       <option>Earned</option>
                    </select>
                 </div>

                 <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Reason</label>
                    <textarea 
                      className="input-field min-h-[100px]" 
                      placeholder="Explain why you need leave..."
                      required
                      onChange={(e) => setFormData({...formData, reason: e.target.value})}
                    ></textarea>
                 </div>

                 <div className="flex gap-4 pt-4">
                    <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-4 text-gray-400 font-bold hover:text-gray-600">Cancel</button>
                    <button type="submit" className="flex-1 btn-primary py-4">Submit Request</button>
                 </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Leaves;
