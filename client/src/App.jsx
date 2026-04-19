import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Dashboard from './pages/Dashboard/Dashboard';
import Employees from './pages/Employees/Employees';
import Attendance from './pages/Attendance/Attendance';
import Leaves from './pages/Leaves/Leaves';
import Sidebar from './components/Layout/Sidebar';
import Shifts from './pages/Shifts/Shifts';
import Payroll from './pages/Payroll/Payroll';
import { authService } from './services/api';
import { Toaster } from 'react-hot-toast';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    }
  }
});

const App = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      authService.getProfile()
        .then(res => setUser(res.data))
        .catch((err) => {
          if (!err.response) {
            setError('System is offline. Please check your connection or start the backend.');
          } else {
            localStorage.removeItem('token');
          }
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  if (error) return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-primary text-white p-10 text-center">
      <div className="w-24 h-24 bg-white bg-opacity-10 rounded-full flex items-center justify-center mb-8 animate-pulse">
        <span className="text-4xl text-danger">⚠</span>
      </div>
      <h1 className="text-4xl font-black mb-4 tracking-tighter">Connection Lost</h1>
      <p className="text-xl text-blue-100 max-w-md mb-10 leading-relaxed opacity-80">{error}</p>
      <button 
        onClick={() => window.location.reload()}
        className="px-10 py-4 bg-white text-primary font-bold rounded-2xl shadow-2xl hover:scale-105 transition-all active:scale-95"
      >
        Retry Connection
      </button>
    </div>
  );

  if (loading) return <div className="h-screen w-screen flex items-center justify-center bg-primary-dark text-white text-2xl font-bold">Loading Shree Radha AttendX...</div>;

  return (
    <QueryClientProvider client={queryClient}>
      <Toaster position="top-right" />
      <Router>
        <div className="flex min-h-screen bg-background">
          {user && <Sidebar user={user} setUser={setUser} />}
          <main className={`flex-1 overflow-y-auto p-4 md:p-8 ${user ? 'md:ml-64' : ''}`}>
            <Routes>
              <Route path="/login" element={!user ? <Login setUser={setUser} /> : <Navigate to="/" />} />
              <Route path="/register" element={!user ? <Register setUser={setUser} /> : <Navigate to="/" />} />
              <Route path="/" element={user ? <Dashboard user={user} /> : <Navigate to="/login" />} />
              <Route path="/employees" element={user?.role === 'Admin' ? <Employees /> : <Navigate to="/" />} />
              <Route path="/shifts" element={user?.role === 'Admin' ? <Shifts /> : <Navigate to="/" />} />
              <Route path="/attendance" element={user ? <Attendance user={user} /> : <Navigate to="/login" />} />
              <Route path="/leaves" element={user ? <Leaves user={user} /> : <Navigate to="/login" />} />
              <Route path="/payroll" element={user ? <Payroll user={user} /> : <Navigate to="/login" />} />
            </Routes>
          </main>
        </div>
      </Router>
    </QueryClientProvider>
  );
};

export default App;
