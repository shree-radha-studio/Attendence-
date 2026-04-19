import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  CalendarCheck, 
  ClipboardList, 
  LogOut, 
  Clock,
  DollarSign 
} from 'lucide-react';
import { authService } from '../../services/api';
import toast from 'react-hot-toast';

const Sidebar = ({ user, setUser }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authService.logout();
      localStorage.removeItem('token');
      setUser(null);
      toast.success('Successfully logged out');
      navigate('/login');
    } catch (err) {
      toast.error('Logout failed');
    }
  };

  const navLinks = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Attendance', icon: CalendarCheck, path: '/attendance' },
    { name: 'Leaves', icon: ClipboardList, path: '/leaves' },
    { name: 'Payroll', icon: DollarSign, path: '/payroll' },
  ];

  if (user.role === 'Admin') {
    navLinks.push({ name: 'Employees', icon: Users, path: '/employees' });
    navLinks.push({ name: 'Shifts', icon: Clock, path: '/shifts' });
  }

  return (
    <>
      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around p-3 z-50">
        {navLinks.map((link) => (
          <NavLink key={link.path} to={link.path} className={({ isActive }) => `p-2 rounded-xl transition-all ${isActive ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:bg-gray-50'}`}>
            <link.icon size={24} />
          </NavLink>
        ))}
        <button onClick={handleLogout} className="p-2 rounded-xl text-red-400 hover:bg-red-50 transition-all">
           <LogOut size={24} />
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-primary text-white h-screen fixed left-0 top-0 z-40 shadow-2xl overflow-hidden">
        <div className="p-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
            <span className="text-primary font-bold text-xl">X</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight">AttendX</h1>
        </div>

        <nav className="flex-1 px-4 mt-4 flex flex-col gap-2">
          {navLinks.map((link) => (
            <NavLink 
              key={link.path} 
              to={link.path} 
              className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
            >
              <link.icon size={20} />
              <span className="font-medium text-sm">{link.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white border-opacity-10">
          <div className="flex items-center gap-3 p-3 bg-white bg-opacity-10 rounded-2xl mb-4">
            <div className="w-10 h-10 rounded-full bg-white bg-opacity-20 flex items-center justify-center font-bold">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate">{user.name}</p>
              <p className="text-[10px] text-white text-opacity-60 truncate">{user.role}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-300 hover:text-red-100 hover:bg-white hover:bg-opacity-10 rounded-xl transition-all"
          >
            <LogOut size={20} />
            <span className="text-sm font-medium">Log out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
