import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  UserPlus, 
  MapPin, 
  Mail,
  X
} from 'lucide-react';
import { employeeService, authService } from '../../services/api';
import toast from 'react-hot-toast';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const { data } = await employeeService.getAll();
      if (data && Array.isArray(data)) {
        setEmployees(data);
      }
    } catch (err) {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await employeeService.delete(id);
        toast.success('Employee removed');
        fetchEmployees();
      } catch (err) {
        toast.error('Delete failed');
      }
    }
  };

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    workRole: '',
    salary: 0,
    address: ''
  });

  useEffect(() => {
    if (selectedEmployee) {
      setForm({
        name: selectedEmployee.name || '',
        email: selectedEmployee.email || '',
        password: '',
        workRole: selectedEmployee.workRole || '',
        salary: selectedEmployee.salary || 0,
        address: selectedEmployee.workLocation?.address || ''
      });
    } else {
      setForm({ name: '', email: '', password: '', workRole: '', salary: 0, address: '' });
    }
  }, [selectedEmployee]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        workLocation: { address: form.address }
      };

      if (selectedEmployee) {
        await employeeService.update(selectedEmployee._id, payload);
      } else {
        await authService.register({ ...payload, role: 'Employee' });
      }
      
      toast.success(selectedEmployee ? 'Employee updated' : 'Employee onboarded');
      setShowForm(false);
      fetchEmployees();
      setSelectedEmployee(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const filtered = employees.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 fade-in">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Workforce Directory</h2>
          <p className="text-gray-500 font-medium">Manage and track your company's talent.</p>
        </div>
        <button 
          onClick={() => { setSelectedEmployee(null); setShowForm(true); }}
          className="btn-primary flex items-center gap-2"
        >
          <UserPlus size={20} /> Add New Employee
        </button>
      </header>

      <div className="glass-card overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-white bg-opacity-50 flex items-center justify-between">
           <div className="relative w-full max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Search by name or email..." 
                className="w-full pl-12 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all text-sm font-medium"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
           </div>
           <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{filtered.length} Employees</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 bg-opacity-50 border-b border-gray-100">
              <tr>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Employee</th>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Role</th>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Location</th>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [...Array(5)].map((_, i) => (
                   <tr key={i} className="animate-pulse">
                      <td className="px-8 py-5"><div className="h-4 bg-gray-100 rounded w-2/3"></div></td>
                      <td className="px-8 py-5"><div className="h-4 bg-gray-100 rounded w-1/2"></div></td>
                      <td className="px-8 py-5"><div className="h-4 bg-gray-100 rounded w-1/3"></div></td>
                      <td className="px-8 py-5"><div className="h-4 bg-gray-100 rounded w-1/4 ml-auto"></div></td>
                   </tr>
                ))
              ) : filtered.length > 0 ? filtered.map((emp) => (
                <tr key={emp._id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary bg-opacity-10 text-primary font-bold flex items-center justify-center">
                        {emp.name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">{emp.name || 'Unnamed'}</p>
                        <p className="text-xs text-gray-500 font-medium">{emp.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 bg-primary bg-opacity-10 text-primary text-[10px] font-bold rounded-full uppercase">
                       {emp.workRole || 'Unassigned'}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2 text-xs text-gray-500 font-medium tracking-tight">
                       <MapPin size={14} className="text-gray-300" />
                       {emp.workLocation?.address || 'Remote'}
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                         onClick={() => { setSelectedEmployee(emp); setShowForm(true); }}
                         className="p-2 text-gray-400 hover:text-primary transition-colors"
                       ><Edit2 size={18} /></button>
                      <button 
                         onClick={() => handleDelete(emp._id)}
                         className="p-2 text-gray-400 hover:text-danger transition-colors"
                      ><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-400 opacity-50">
                       <UserPlus size={48} strokeWidth={1} className="mb-4" />
                       <p className="text-sm font-bold uppercase tracking-widest">Workforce is currently empty</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Employee Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-primary-dark bg-opacity-40 backdrop-blur-sm" onClick={() => setShowForm(false)}></div>
           <div className="bg-white rounded-3xl p-8 max-w-2xl w-full relative z-10 shadow-2xl">
              <div className="flex justify-between items-center mb-8">
                 <h3 className="text-2xl font-black text-gray-800 tracking-tight">
                    {selectedEmployee ? 'Edit Employee Data' : 'Add New Workforce Member'}
                 </h3>
                 <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-full transition-all text-gray-400"><X size={24} /></button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Full Name</label>
                       <input 
                         type="text" 
                         className="input-field" 
                         value={form.name} 
                         onChange={(e) => setForm({...form, name: e.target.value})} 
                         placeholder="John Doe" 
                         required 
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Email Address</label>
                       <input 
                         type="email" 
                         className="input-field" 
                         value={form.email} 
                         onChange={(e) => setForm({...form, email: e.target.value})} 
                         placeholder="john@company.com" 
                         required 
                       />
                    </div>
                 </div>

                 {!selectedEmployee && (
                   <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Initial Password</label>
                      <input 
                        type="password" 
                        className="input-field" 
                        value={form.password} 
                        onChange={(e) => setForm({...form, password: e.target.value})} 
                        placeholder="••••••••" 
                        required 
                      />
                   </div>
                 )}

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Work Role</label>
                       <input 
                         type="text" 
                         className="input-field" 
                         value={form.workRole} 
                         onChange={(e) => setForm({...form, workRole: e.target.value})} 
                         placeholder="Manager / Worker" 
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Monthly Salary (Est)</label>
                       <input 
                         type="number" 
                         className="input-field" 
                         value={form.salary} 
                         onChange={(e) => setForm({...form, salary: e.target.value})} 
                         placeholder="0" 
                       />
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Office Location (For Geo-fencing)</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      value={form.address} 
                      onChange={(e) => setForm({...form, address: e.target.value})} 
                      placeholder="Main Office, Building A" 
                    />
                 </div>

                 <div className="pt-6 border-t border-gray-100 flex gap-4">
                    <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-4 text-gray-400 font-bold hover:text-gray-600">Cancel</button>
                    <button type="submit" className="flex-1 btn-primary py-4">
                       {selectedEmployee ? 'Save Changes' : 'Onboard Employee'}
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
