import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Menu, LogOut, User, Settings, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../utils/cn';

const routeNames = {
  '/registrar/dashboard': 'Dashboard',
  '/registrar/register': 'Register Patient',
  '/registrar/search': 'Search Patient',
  '/registrar/upload': 'Appointment Upload',
  '/admin/dashboard': 'Admin Dashboard',
  '/admin/users': 'System Users',
  '/admin/cameras': 'Camera Monitoring',
  '/admin/reports': 'System Reports',
  '/admin/messaging': 'Messaging & Templates',
  '/admin/settings': 'System Settings',
};

export default function TopBar({ onMenuClick }) {
  const { user, role, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const notificationsRef = useRef(null);
  const userMenuRef = useRef(null);

  const title = routeNames[location.pathname] || 'Salud360';

  // Mock Notifications
  const mockNotifications = [
    { id: 1, title: 'New Patient Registered', time: '5m ago', type: 'success', icon: CheckCircle },
    { id: 2, title: 'Camera 2 Connection Lost', time: '12m ago', type: 'error', icon: AlertCircle },
    { id: 3, title: 'Daily Report Ready', time: '1h ago', type: 'info', icon: Info },
  ];

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 lg:h-20 bg-white border-b border-border flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 z-50 shadow-sm relative w-full">
      <div className="flex items-center gap-3 sm:gap-4 overflow-hidden">
        <button onClick={onMenuClick} className="lg:hidden p-2 -ml-2 text-muted hover:text-text hover:bg-surface rounded-lg transition-colors shrink-0">
          <Menu size={24} />
        </button>
        <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-text truncate pr-2 sm:pr-4">{title}</h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        {/* Notifications */}
        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={cn(
              "p-2 relative text-muted hover:text-primary transition-colors hover:bg-surface rounded-full outline-none",
              showNotifications && "bg-surface text-primary"
            )}
          >
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full border-2 border-white"></span>
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-border overflow-hidden z-50"
              >
                <div className="p-4 border-b border-border flex justify-between items-center bg-surface/30">
                  <h3 className="font-bold text-text">Notifications</h3>
                  <button className="text-xs text-primary font-bold hover:underline">Mark all as read</button>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {mockNotifications.map((n) => (
                    <div key={n.id} className="p-4 border-b border-border last:border-0 hover:bg-surface transition-colors cursor-pointer flex gap-3">
                      <div className={cn(
                        "p-2 rounded-lg shrink-0 h-fit",
                        n.type === 'success' && "bg-success/10 text-success",
                        n.type === 'error' && "bg-accent/10 text-accent",
                        n.type === 'info' && "bg-primary/10 text-primary"
                      )}>
                        <n.icon size={16} />
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <p className="text-sm font-semibold text-text leading-tight">{n.title}</p>
                        <p className="text-xs text-muted leading-tight">{n.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3 bg-surface/30 border-t border-border text-center">
                  <button className="text-sm font-bold text-muted hover:text-primary transition-colors">View all notifications</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="h-6 w-px bg-border hidden sm:block"></div>

        {/* User Menu */}
        <div className="relative" ref={userMenuRef}>
          <div
            onClick={() => setShowUserMenu(!showUserMenu)}
            className={cn(
              "flex items-center gap-2 cursor-pointer hover:bg-surface px-2 py-1 rounded-full transition-colors outline-none",
              showUserMenu && "bg-surface"
            )}
          >
            <div className="relative">
              <img src={user?.avatar} alt={user?.name} className="w-8 h-8 rounded-full border border-border shrink-0" />
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-success rounded-full border-2 border-white"></div>
            </div>
            <span className="text-sm font-bold text-text hidden md:block max-w-[120px] truncate">{user?.name}</span>
          </div>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-border overflow-hidden z-[9999] py-1"
              >
                <div className="px-4 py-3 border-b border-border md:hidden">
                  <p className="text-sm font-bold text-text truncate">{user?.name}</p>
                  <p className="text-xs text-muted truncate">{user?.role}</p>
                </div>

                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    if (role === 'Admin') navigate('/admin/settings');
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-text hover:bg-surface transition-colors"
                >
                  <Settings size={18} className="text-muted" />
                  Settings
                </button>

                <div className="h-px bg-border my-1"></div>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-accent hover:bg-accent/5 transition-colors"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
