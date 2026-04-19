import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  DollarSign, 
  Download, 
  Calendar, 
  Search, 
  TrendingUp,
  FileText,
  AlertCircle,
  Clock
} from 'lucide-react';
import { payrollService } from '../../services/api';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

const Payroll = ({ user }) => {
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterMonth, setFilterMonth] = useState(new Date().getMonth() + 1);
  const [filterYear, setFilterYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = user.role === 'Admin' 
        ? await payrollService.generate({ month: filterMonth, year: filterYear })
        : await payrollService.getMy();
      setPayrolls(res.data);
    } catch (err) {
      toast.error('Financial sync failed');
    } finally {
      setLoading(false);
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text(`AttendX Payroll Report - ${filterMonth}/${filterYear}`, 14, 15);
    const tableData = payrolls.map(p => [
      p.user?.name || user.name,
      p.totalHours,
      p.overtimeHours,
      `₹${p.lateDeductions}`,
      `₹${p.calculatedSalary}`,
      p.status
    ]);
    doc.autoTable({
      head: [['Employee', 'Hours', 'OT', 'Deductions', 'Net Pay', 'Status']],
      body: tableData,
      startY: 20,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] }
    });
    doc.save(`AttendX_Payroll_${filterMonth}_${filterYear}.pdf`);
  };

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(payrolls.map(p => ({
      Employee: p.user?.name || user.name,
      Hours: p.totalHours,
      Overtime: p.overtimeHours,
      Deductions: p.lateDeductions,
      NetSalary: p.calculatedSalary,
      Status: p.status
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Payroll");
    XLSX.writeFile(wb, `AttendX_Payroll_${filterMonth}_${filterYear}.xlsx`);
  };

  if (loading) return <div className="p-10 text-center animate-pulse text-gray-400 font-black uppercase tracking-widest">Compiling Ledger...</div>;

  return (
    <div className="space-y-8 fade-in">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Compensation Portal</h2>
          <p className="text-gray-500 font-medium tracking-tight">Automated salary disbursement & audit</p>
        </div>
        
        {user.role === 'Admin' && (
          <div className="flex gap-4">
            <button onClick={exportPDF} className="p-3 bg-white border border-gray-100 rounded-2xl shadow-sm text-danger hover:bg-danger hover:text-white transition-all">
               <FileText size={20} />
            </button>
            <button onClick={exportExcel} className="p-3 bg-white border border-gray-100 rounded-2xl shadow-sm text-success hover:bg-success hover:text-white transition-all">
               <Download size={20} />
            </button>
            <button 
              onClick={fetchData}
              className="bg-primary text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:shadow-xl transition-all active:scale-95"
            >
              Recalculate Batch
            </button>
          </div>
        )}
      </header>

      {user.role === 'Admin' && (
        <div className="glass-card p-6 flex flex-wrap gap-6 items-center bg-white bg-opacity-50">
           <div className="flex items-center gap-3">
              <Calendar size={18} className="text-gray-400" />
              <select 
                value={filterMonth} 
                onChange={(e) => setFilterMonth(Number(e.target.value))}
                className="bg-transparent font-bold text-gray-700 focus:outline-none"
              >
                {Array.from({length: 12}, (_, i) => (
                  <option key={i+1} value={i+1}>{new Date(0, i).toLocaleString('en', {month: 'long'})}</option>
                ))}
              </select>
           </div>
           <div className="h-6 w-px bg-gray-200"></div>
           <div className="flex items-center gap-3">
              <input 
                type="number" 
                value={filterYear} 
                onChange={(e) => setFilterYear(Number(e.target.value))}
                className="bg-transparent font-bold text-gray-700 w-20 focus:outline-none"
              />
           </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        <div className="glass-card overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 bg-opacity-50 border-b border-gray-100">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Personnel</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Attendance</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">OT Bonus</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Deductions</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Net Payable</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {payrolls.map((p) => (
                <tr key={p._id} className="group hover:bg-gray-50 transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 bg-primary bg-opacity-10 rounded-xl flex items-center justify-center text-primary font-black text-xs">
                          {p.user?.name?.charAt(0) || user.name.charAt(0)}
                       </div>
                       <div>
                          <p className="text-xs font-black text-gray-800">{p.user?.name || user.name}</p>
                          <p className="text-[10px] text-gray-400 font-bold uppercase">{filterMonth}/{filterYear}</p>
                       </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 font-bold text-gray-700 text-xs">
                    <div className="flex items-center gap-2">
                       <Clock size={14} className="text-gray-300" /> {p.totalHours} hrs
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="text-success font-black text-xs">₹{(p.overtimeHours * 1.5 * 500).toFixed(0)}</span>
                  </td>
                  <td className="px-8 py-6">
                    <span className="text-danger font-black text-xs">— ₹{p.lateDeductions}</span>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-sm font-black text-gray-800 tracking-tighter">₹{p.calculatedSalary.toLocaleString()}</p>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${p.status === 'Paid' ? 'bg-success bg-opacity-10 text-success' : 'bg-warning bg-opacity-10 text-warning'}`}>
                       {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {payrolls.length === 0 && (
            <div className="py-20 text-center flex flex-col items-center opacity-20 grayscale">
               <DollarSign size={64} strokeWidth={1} />
               <p className="text-xs font-black uppercase tracking-[0.3em] mt-4">No payroll records detected</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Payroll;
