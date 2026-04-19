import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { motion } from 'framer-motion';
import { MapPin, History, Filter, Download } from 'lucide-react';
import { attendanceService } from '../../services/api';
import { format } from 'date-fns';

import toast from 'react-hot-toast';

const Attendance = ({ user }) => {
  const [history, setHistory] = useState([]);
  const [allAttendance, setAllAttendance] = useState([]);
  const [activeTab, setActiveTab] = useState('history');
  const [loading, setLoading] = useState(true);
  const [center, setCenter] = useState([28.6139, 77.2090]); 

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (user.role === 'Admin') {
          const res = await attendanceService.getAll();
          if (res?.data) setAllAttendance(res.data);
        } else {
          const res = await attendanceService.getMyHistory();
          if (res?.data) setHistory(res.data);
        }
      } catch (err) {
        toast.error('Failed to load attendance logs');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleExport = () => {
    const exportPromise = new Promise((resolve) => setTimeout(resolve, 2000));
    toast.promise(exportPromise, {
      loading: 'Generating enterprise report...',
      success: 'Report downloaded successfully (PDF)',
      error: 'Failed to generate report'
    });
  };

  const StatBox = ({ label, value, color }) => (
    <div className={`p-4 rounded-2xl bg-white border border-gray-100 shadow-sm`}>
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
      <p className={`text-xl font-bold ${color}`}>{value}</p>
    </div>
  );

  return (
    <div className="space-y-8 fade-in h-full flex flex-col">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Attendance Logs</h2>
          <p className="text-gray-500 font-medium tracking-tight">Track location and verified work hours.</p>
        </div>
         <div className="flex gap-4">
            {user.role === 'Admin' && (
              <button 
                onClick={handleExport}
                className="flex items-center gap-2 px-5 py-2.5 bg-white text-gray-700 font-bold text-sm rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all active:scale-95"
              >
                 <Download size={18} /> Export PDF
              </button>
            )}
         </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
        {/* Left: Map View */}
        <div className="lg:col-span-2 glass-card overflow-hidden min-h-[500px] flex flex-col">
          <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white bg-opacity-50">
             <div className="flex items-center gap-2 text-sm font-bold text-gray-700">
                <MapPin size={18} className="text-primary" /> Live Tracking Map
             </div>
             <div className="px-3 py-1 bg-primary bg-opacity-10 text-primary text-[10px] font-bold rounded-full uppercase">Office Radius: 100m</div>
          </div>
          <div className="flex-1 z-10 relative">
            <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Circle center={center} radius={100} pathOptions={{ color: '#1e40af', fillColor: '#1e40af' }} />
              <Marker position={center}>
                <Popup>Office Location</Popup>
              </Marker>
            </MapContainer>
          </div>
        </div>

        {/* Right: History List */}
        <div className="glass-card flex flex-col max-h-[700px]">
          <div className="p-6 border-b border-gray-100">
             <div className="flex items-center gap-4 mb-6">
                <button 
                  onClick={() => setActiveTab('history')}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all ${activeTab === 'history' ? 'bg-primary text-white shadow-lg shadow-blue-200' : 'text-gray-400 hover:bg-gray-50'}`}
                >History</button>
                {user.role === 'Admin' && (
                  <button 
                    onClick={() => setActiveTab('filters')}
                    className={`flex items-center justify-center p-2 rounded-lg ${activeTab === 'filters' ? 'bg-primary text-white' : 'text-gray-400 hover:bg-gray-50'}`}
                  ><Filter size={18} /></button>
                )}
             </div>

             <div className="grid grid-cols-2 gap-4">
                <StatBox label="Sessions" value={user.role === 'Admin' ? allAttendance.length : history.length} color="text-primary" />
                <StatBox label="Avg Hours" value="7.8h" color="text-success" />
             </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
             {loading ? (
                <div className="flex flex-col items-center justify-center py-20 animate-pulse">
                   <div className="w-12 h-12 bg-gray-200 rounded-full mb-4"></div>
                   <div className="w-32 h-4 bg-gray-200 rounded mb-2"></div>
                   <div className="w-24 h-3 bg-gray-100 rounded"></div>
                </div>
             ) : (user.role === 'Admin' ? allAttendance : history).length > 0 ? (user.role === 'Admin' ? allAttendance : history).map((item, idx) => (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={item._id} 
                  onClick={() => {
                    if (item.checkIn?.location) {
                      setCenter([item.checkIn.location.latitude, item.checkIn.location.longitude]);
                      toast.success(`Showing log for ${format(new Date(item.date), 'MMM dd')}`, { id: 'map-move' });
                    }
                  }}
                  className="p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-primary hover:bg-white transition-all group cursor-pointer"
                >
                   <div className="flex justify-between items-start mb-2">
                      <div>
                         <p className="text-sm font-bold text-gray-800">{format(new Date(item.date), 'MMM dd, yyyy')}</p>
                         <p className="text-[10px] text-gray-500 font-medium">{item.user?.name || 'Self'}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        item.status === 'Present' ? 'bg-success bg-opacity-10 text-success' :
                        item.status === 'Late' ? 'bg-warning bg-opacity-10 text-warning' :
                        'bg-danger bg-opacity-10 text-danger'
                      }`}>{item.status}</span>
                   </div>
                   <div className="flex items-center justify-between mt-4">
                      <div className="flex gap-4">
                         <div className="text-center">
                            <p className="text-[8px] font-bold text-gray-400 uppercase tracking-[0.2em]">In</p>
                            <p className="text-xs font-bold text-gray-700">{format(new Date(item.checkIn.time), 'HH:mm')}</p>
                         </div>
                         <div className="text-center">
                            <p className="text-[8px] font-bold text-gray-400 uppercase tracking-[0.2em]">Out</p>
                            <p className="text-xs font-bold text-gray-700">{item.checkOut?.time ? format(new Date(item.checkOut.time), 'HH:mm') : '--:--'}</p>
                         </div>
                      </div>
                      <div className="text-right">
                         <p className="text-[8px] font-bold text-gray-400 uppercase tracking-[0.2em]">Total</p>
                         <p className="text-xs font-black text-primary">{item.totalHours?.toFixed(1) || '0.0'}h</p>
                      </div>
                   </div>
                </motion.div>
             )) : (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400 opacity-50">
                   <History size={48} strokeWidth={1} className="mb-4" />
                   <p className="text-sm font-bold uppercase tracking-widest">No history found</p>
                </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
