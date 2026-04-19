import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Clock, 
  Calendar, 
  UserPlus, 
  Trash2, 
  CheckCircle2,
  Settings2,
  Users
} from 'lucide-react';
import { shiftService, employeeService } from '../../services/api';
import toast from 'react-hot-toast';

const Shifts = () => {
  const [shifts, setShifts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedShift, setSelectedShift] = useState(null);

  const [newShift, setNewShift] = useState({
    name: 'Morning',
    startTime: '09:00',
    endTime: '17:00',
    gracePeriod: 15,
    workDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [shiftsRes, employeesRes] = await Promise.all([
        shiftService.getAll(),
        employeeService.getAll()
      ]);
      setShifts(shiftsRes.data);
      setEmployees(employeesRes.data);
    } catch (err) {
      toast.error('Failed to sync shift data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateShift = async (e) => {
    e.preventDefault();
    try {
      await shiftService.create(newShift);
      toast.success('New shift created');
      setShowAddModal(false);
      fetchData();
    } catch (err) {
      toast.error('Creation failed');
    }
  };

  const handleAssign = async (userId) => {
    try {
      await shiftService.assign({ userId, shiftId: selectedShift._id });
      toast.success('Employee assigned to shift');
      setShowAssignModal(false);
      fetchData();
    } catch (err) {
      toast.error('Assignment failed');
    }
  };

  if (loading) return <div className="p-10 text-center text-gray-400 font-black animate-pulse uppercase tracking-[0.2em]">Synchronizing Shifts...</div>;

  return (
    <div className="space-y-8 fade-in">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Shift Governance</h2>
          <p className="text-gray-500 font-medium tracking-tight">Manage workforce schedules & availability</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-primary text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-lg hover:shadow-xl transition-all active:scale-95"
        >
          <Plus size={18} /> Define New Shift
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {shifts.map((shift) => (
          <motion.div 
            layout
            key={shift._id}
            className="glass-card p-0 overflow-hidden group"
          >
            <div className={`p-4 bg-primary bg-opacity-5 border-b border-gray-100 flex justify-between items-center`}>
               <h3 className="font-black text-gray-800 uppercase text-xs tracking-widest">{shift.name}</h3>
               <div className="p-2 rounded-lg bg-white shadow-sm text-primary">
                  <Clock size={16} />
               </div>
            </div>
            <div className="p-6 space-y-4">
               <div className="flex justify-between items-end">
                  <div>
                     <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Schedule</p>
                     <p className="text-xl font-black text-gray-800 tracking-tighter">{shift.startTime} <span className="text-gray-300 mx-1">—</span> {shift.endTime}</p>
                  </div>
                  <div className="text-right">
                     <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Grace</p>
                     <p className="text-xs font-bold text-gray-600">{shift.gracePeriod}m</p>
                  </div>
               </div>
               
               <div className="flex flex-wrap gap-1 mt-4">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                    <div key={day} className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black transition-all ${shift.workDays.includes(day) ? 'bg-primary text-white' : 'bg-gray-100 text-gray-300'}`}>
                       {day.charAt(0)}
                    </div>
                  ))}
               </div>

               <button 
                onClick={() => { setSelectedShift(shift); setShowAssignModal(true); }}
                className="w-full mt-6 py-3 bg-gray-50 text-gray-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-gray-100 hover:bg-white hover:text-primary transition-all flex items-center justify-center gap-2"
               >
                  <UserPlus size={14} /> Assign Employees
               </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-black bg-opacity-20 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-8">
                <h3 className="text-2xl font-black text-gray-800 tracking-tight mb-8">Define Shift</h3>
                <form onSubmit={handleCreateShift} className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Shift Template</label>
                      <select 
                        value={newShift.name}
                        onChange={(e) => setNewShift({...newShift, name: e.target.value})}
                        className="w-full p-4 bg-gray-50 border-none rounded-2xl font-bold text-gray-700 focus:ring-2 focus:ring-primary transition-all"
                      >
                        <option>Morning</option>
                        <option>Evening</option>
                        <option>Night</option>
                        <option>Custom</option>
                      </select>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Start</label>
                        <input type="time" value={newShift.startTime} onChange={(e) => setNewShift({...newShift, startTime: e.target.value})} className="w-full p-4 bg-gray-50 border-none rounded-2xl font-bold" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">End</label>
                        <input type="time" value={newShift.endTime} onChange={(e) => setNewShift({...newShift, endTime: e.target.value})} className="w-full p-4 bg-gray-50 border-none rounded-2xl font-bold" />
                      </div>
                   </div>
                   <button type="submit" className="w-full py-5 bg-primary text-white rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl hover:shadow-primary/20 transition-all">
                      Confirm Parameters
                   </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}

        {showAssignModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowAssignModal(false)} className="absolute inset-0 bg-black bg-opacity-20 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md">
              <div className="p-8">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-2xl font-black text-gray-800 tracking-tight">Assign {selectedShift?.name}</h3>
                   <span className="bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Select Personnel</span>
                </div>
                <div className="max-h-[400px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                   {employees.map(emp => (
                     <div key={emp._id} className="p-4 bg-gray-50 rounded-2xl flex items-center justify-between group hover:bg-white transition-all shadow-sm">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-xs font-black text-primary">
                              {emp.name.charAt(0)}
                           </div>
                           <div>
                              <p className="text-xs font-black text-gray-800">{emp.name}</p>
                              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">{emp.workRole || 'Employee'}</p>
                           </div>
                        </div>
                        <button 
                          onClick={() => handleAssign(emp._id)}
                          className="p-2 text-gray-300 hover:text-success hover:bg-success hover:bg-opacity-10 rounded-xl transition-all"
                        >
                           <CheckCircle2 size={24} />
                        </button>
                     </div>
                   ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Shifts;
