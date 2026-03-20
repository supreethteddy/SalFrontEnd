import React, { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, UserPlus, Search, Upload, Users, Video, BarChart3, MessageSquare, Settings, LogOut, X } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export default function Sidebar({ isOpen, onClose }) {
  const { user, role, logout } = useAuthStore();
  const location = useLocation();

  // Close sidebar on route change on mobile
  useEffect(() => {
    onClose();
  }, [location.pathname]);

  const registrarLinks = [
    { name: 'Dashboard', path: '/registrar/dashboard', icon: LayoutDashboard },
    { name: 'Register Patient', path: '/registrar/register', icon: UserPlus },
    { name: 'Search Patient', path: '/registrar/search', icon: Search },
    { name: 'Appointment Upload', path: '/registrar/upload', icon: Upload },
  ];

  const adminLinks = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'User Management', path: '/admin/users', icon: Users },
    { name: 'Camera Monitoring', path: '/admin/cameras', icon: Video },
    { name: 'Reports', path: '/admin/reports', icon: BarChart3 },
    { name: 'Messaging', path: '/admin/messaging', icon: MessageSquare },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  const links = role === 'Admin' ? adminLinks : registrarLinks;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden backdrop-blur-sm" 
          onClick={onClose}
        />
      )}
      
      <aside 
        className={`fixed inset-y-0 left-0 w-[260px] lg:static lg:translate-x-0 h-full bg-primary flex flex-col justify-between shrink-0 shadow-2xl lg:shadow-xl z-40 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex flex-col flex-1 overflow-hidden h-full">
          {/* Logo */}
          <div className="h-24 flex items-center justify-between px-6 border-b border-white/5 shrink-0 bg-white/5 backdrop-blur-sm">
            <div className="flex items-center gap-3">
               <img src="/logo-white.png" alt="Temuco Salud" className="h-14 w-auto drop-shadow-sm transition-transform hover:scale-105 duration-300" />
            </div>
            <button onClick={onClose} className="lg:hidden p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg">
              <X size={20} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-1">
            {links.map((link) => {
              const isActive = location.pathname.startsWith(link.path);
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative group ` +
                    (isActive
                      ? 'bg-white text-primary shadow-sm'
                      : 'text-white/90 hover:bg-white/10 hover:text-white')
                  }
                >
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent rounded-l-xl"></div>
                  )}
                  <Icon size={20} className={isActive ? 'text-primary' : 'text-white/70 group-hover:text-white'} />
                  {link.name}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User Area */}
        <div className="p-4 border-t border-white/10 bg-black/10 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <img src={user?.avatar} alt={user?.name} className="w-9 h-9 rounded-full border-2 border-white/20" />
              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-white text-sm font-semibold truncate">{user?.name}</span>
                <span className="text-white/70 text-xs font-medium truncate">{user?.role}</span>
              </div>
            </div>
            <button 
              onClick={logout}
              className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              title="Sign out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
