import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  UserCheck, 
  Clock, 
  Briefcase, 
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { employeeService, attendanceService } from '../../services/api';
import socket from '../../services/socket';
import Webcam from "react-webcam";
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    lateToday: 0,
    avgHours: 0
  });

  const [analytics, setAnalytics] = useState([]);
  const [liveLogs, setLiveLogs] = useState([]);
  const [isOnline, setIsOnline] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [statsRes, analyticsRes] = await Promise.all([
          employeeService.getStats(),
          attendanceService.getAnalytics()
        ]);
        
        if (statsRes?.data) setStats(statsRes.data);
        if (analyticsRes?.data) setAnalytics(analyticsRes.data);
        setIsOnline(true);
      } catch (err) {
        toast.error('System synchronization failed');
        setIsOnline(false);
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    // Live Socket Updates
    socket.on('attendance_update', (data) => {
      setLiveLogs(prev => [data, ...prev].slice(0, 10));
      toast(`${data.user.name} checked ${data.type.replace('check-', '')}!`, {
        icon: data.type === 'check-in' ? '👋' : '🏁',
        style: { borderRadius: '14px', background: '#333', color: '#fff' }
      });
      employeeService.getStats().then(res => { if(res.data) setStats(res.data); });
    });

    return () => socket.off('attendance_update');
  }, []);

  const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <motion.div 
      whileHover={{ y: -5 }}
      className="glass-card p-6 flex items-center justify-between group"
    >
      <div>
        <p className="text-gray-500 text-[10px] font-black mb-2 uppercase tracking-[0.2em]">{title}</p>
        <h3 className="text-3xl font-black text-gray-800 tracking-tighter">{value}</h3>
        {trend && <p className="text-[10px] text-success font-black mt-2 flex items-center gap-1 uppercase">
          <TrendingUp size={12} /> {trend}
        </p>}
      </div>
      <div className={`p-4 rounded-2xl ${color} bg-opacity-10 text-opacity-100 transition-transform group-hover:rotate-12`}>
        <Icon size={28} className={color.replace('bg-', 'text-')} />
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-8 fade-in">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Enterprise Dashboard</h2>
          <p className="text-gray-500 font-medium tracking-tight">Real-time SaaS Workforce Monitoring</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-white px-5 py-2.5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-2 text-xs font-black text-gray-600 uppercase tracking-widest">
            <Clock size={16} className="text-primary" /> {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} className="glass-card p-6 h-36 animate-pulse bg-gray-50"></div>
          ))
        ) : (
          <>
            <StatCard title="Workforce" value={stats.totalEmployees} icon={Users} color="bg-primary" trend="+12% growth" />
            <StatCard title="Active Now" value={stats.presentToday} icon={UserCheck} color="bg-success" trend="Normal pace" />
            <StatCard title="Lateness" value={stats.lateToday} icon={AlertCircle} color="bg-warning" trend="-2% decrease" />
            <StatCard title="AI Productivity" value="94%" icon={TrendingUp} color="bg-primary" trend="Optimal" />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-card p-8">
            <div className="flex justify-between items-center mb-8">
               <h3 className="text-xl font-black text-gray-800 tracking-tight uppercase tracking-widest text-sm">Attendance Velocity</h3>
               <div className="flex gap-2 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                  <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-primary"></div> Present</span>
                  <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-warning"></div> Late</span>
               </div>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.length > 0 ? analytics : []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 10, fontWeight: 'bold'}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 10, fontWeight: 'bold'}} />
                  <Tooltip 
                    cursor={{fill: '#f3f4f6'}} 
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', padding: '12px'}}
                  />
                  <Bar dataKey="present" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="late" fill="var(--color-warning)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="space-y-8 h-full flex flex-col">
          <div className="glass-card h-full flex flex-col min-h-[465px]">
             <div className="p-6 border-b border-gray-100 bg-white bg-opacity-50">
                <h3 className="text-xs font-black text-gray-800 uppercase tracking-[0.2em] flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-success animate-ping"></div> Live Activity Feed
                </h3>
             </div>
             <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {liveLogs.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-30 py-20 grayscale">
                     <Users size={48} strokeWidth={1} />
                     <p className="text-[10px] font-bold uppercase mt-4 tracking-widest text-center">Awaiting system events...</p>
                  </div>
                ) : liveLogs.map((log, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={i} 
                    className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between group hover:bg-white transition-all shadow-sm"
                  >
                     <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg ${log.type === 'check-in' ? 'bg-success' : 'bg-danger'} bg-opacity-10 flex items-center justify-center text-[10px] font-bold ${log.type === 'check-in' ? 'text-success' : 'text-danger'}`}>
                           {log.user.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                           <p className="text-[11px] font-black text-gray-800 leading-tight">{log.user.name}</p>
                           <p className="text-[9px] text-gray-400 font-bold uppercase tracking-tighter">{log.type === 'check-in' ? 'Check-in' : 'Check-out'}</p>
                        </div>
                     </div>
                     <p className="text-[9px] font-black text-gray-300">{new Date(log.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </motion.div>
                ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const EmployeeDashboard = ({ user }) => {
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [session, setSession] = useState(null);
  const [showWebcam, setShowWebcam] = useState(false);
  const webcamRef = React.useRef(null);

  useEffect(() => {
    // Fetch if already checked in today
    attendanceService.getMyHistory().then(res => {
      if (res?.data && Array.isArray(res.data)) {
        const today = new Date().toISOString().split('T')[0];
        const todaySession = res.data.find(a => a.date === today);
        if (todaySession && !todaySession.checkOut?.time) {
          setSession(todaySession);
          setIsActive(true);
          const startTime = new Date(todaySession.checkIn.time).getTime();
          setTimer(Math.floor((Date.now() - startTime) / 1000));
        }
      }
    }).catch(err => toast.error("Could not sync previous session"));
  }, []);

  useEffect(() => {
    let interval = null;
    if (isActive) {
      interval = setInterval(() => {
        setTimer((timer) => timer + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  // Periodic location logging
  useEffect(() => {
    let logInterval = null;
    if (isActive) {
      logInterval = setInterval(() => {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            attendanceService.logLocation({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude
            }).catch(err => console.warn("Location sync failed", err));
          },
          (err) => console.warn("Geolocation error", err.message),
          { enableHighAccuracy: true }
        );
      }, 30000); // Record every 30 seconds
    }
    return () => clearInterval(logInterval);
  }, [isActive]);

  const handleStartWork = () => {
    if (!showWebcam) {
      setShowWebcam(true);
      return;
    }

    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) {
      toast.error("Could not capture selfie. Please ensure camera access.");
      return;
    }

    navigator.geolocation.getCurrentPosition(async (pos) => {
      const formData = new FormData();
      formData.append('latitude', pos.coords.latitude);
      formData.append('longitude', pos.coords.longitude);
      
      // Convert base64 to File
      const blob = await (await fetch(imageSrc)).blob();
      formData.append('selfie', blob, 'selfie.jpg');

      const checkInPromise = attendanceService.checkIn(formData);

      toast.promise(checkInPromise, {
        loading: 'Verifying location & biometric selfie...',
        success: (res) => {
          setSession(res.data);
          setIsActive(true);
          setShowWebcam(false);
          return 'Check-in successful! Have a great shift.';
        },
        error: (err) => err.response?.data?.message || 'Check-in failed'
      });
    }, (err) => toast.error("Location access denied. Please enable GPS."));
  };

  const handleEndWork = () => {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const checkOutPromise = attendanceService.checkOut({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude
      });

      toast.promise(checkOutPromise, {
        loading: 'Recording check-out time...',
        success: () => {
          setIsActive(false);
          setTimer(0);
          setSession(null);
          return 'Work session ended. Good job!';
        },
        error: (err) => err.response?.data?.message || 'Check-out failed'
      });
    }, (err) => toast.error("Location access denied."));
  };

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-8 fade-in">
      <header>
        <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">How's your day, {user?.name?.split(' ')[0] || 'Employee'}?</h2>
        <p className="text-gray-500 font-medium tracking-tight">Status: {isActive ? 'Work Session Active' : 'Offline'}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 glass-card overflow-hidden transition-all duration-500">
          <div className="p-10 text-center relative min-h-[400px] flex flex-col justify-center">
            {showWebcam ? (
              <div className="space-y-6">
                <div className="relative mx-auto w-64 h-64 rounded-3xl overflow-hidden border-4 border-primary border-opacity-20 shadow-xl">
                  <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    className="w-full h-full object-cover"
                    videoConstraints={{ facingMode: "user" }}
                  />
                  <div className="absolute inset-0 border-2 border-dashed border-white border-opacity-50 rounded-2xl m-4"></div>
                </div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Center your face for Biometric Check-in</p>
              </div>
            ) : (
              <>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Current Session Timer</p>
                <div className="text-7xl font-black text-primary tracking-tighter mb-8 tabular-nums">
                  {formatTime(timer)}
                </div>
              </>
            )}
            
            <div className="flex justify-center gap-6 mt-8">
              {!isActive ? (
                <div className="flex flex-col gap-4">
                  <button 
                    onClick={handleStartWork}
                    className="px-10 py-5 bg-success text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transform transition-all active:scale-95"
                  >
                    {showWebcam ? 'Capture & Check-in' : 'Start Workday'}
                  </button>
                  {showWebcam && <button onClick={() => setShowWebcam(false)} className="text-sm font-bold text-gray-400 hover:text-gray-600">Cancel</button>}
                </div>
              ) : (
                <button 
                  onClick={handleEndWork}
                  className="px-10 py-5 bg-danger text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transform transition-all active:scale-95"
                >
                  End Workday
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">
           <div className="glass-card p-6">
              <h4 className="text-sm font-bold text-gray-800 mb-4 uppercase tracking-wider">Today's Summary</h4>
              <div className="space-y-4">
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500 font-medium">Session Status</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${isActive ? 'bg-success bg-opacity-10 text-success' : 'bg-gray-100 text-gray-400'}`}>
                       {isActive ? 'Active' : 'Ended'}
                    </span>
                 </div>
                 {session && (
                   <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500 font-medium">Check-in time</span>
                      <span className="font-bold text-gray-700">{new Date(session.checkIn.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                   </div>
                 )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const Dashboard = ({ user }) => {
  return user.role === 'Admin' ? <AdminDashboard /> : <EmployeeDashboard user={user} />;
};

export default Dashboard;
