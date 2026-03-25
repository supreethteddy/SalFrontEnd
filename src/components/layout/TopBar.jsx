import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Menu, LogOut, Settings, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useLanguage } from '../../i18n/LanguageContext';
import LanguageSelect from '../../i18n/LanguageSelect';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../utils/cn';

export default function TopBar({ onMenuClick }) {
  const { user, role, logout } = useAuthStore();
  const { t, routeTitle } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const notificationsRef = useRef(null);
  const userMenuRef = useRef(null);

  const title = routeTitle(location.pathname);

  const mockNotifications = useMemo(
    () => [
      { id: 1, title: t('topBar.notifNewPatient'), time: t('topBar.time5m'), type: 'success', icon: CheckCircle },
      { id: 2, title: t('topBar.notifCamera'), time: t('topBar.time12m'), type: 'error', icon: AlertCircle },
      { id: 3, title: t('topBar.notifReport'), time: t('topBar.time1h'), type: 'info', icon: Info },
    ],
    [t]
  );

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
    const wasAdmin = role === 'Admin';
    logout();
    navigate(wasAdmin ? '/admin/login' : '/login');
  };

  const roleLabel = role ? t(`roles.${role}`) : '';

  return (
    <header className="h-16 lg:h-20 bg-white border-b border-border flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 z-40 shadow-sm relative w-full">
      <div className="flex items-center gap-3 sm:gap-4 overflow-hidden min-w-0">
        <button onClick={onMenuClick} className="lg:hidden p-2 -ml-2 text-muted hover:text-text hover:bg-surface rounded-lg transition-colors shrink-0">
          <Menu size={24} />
        </button>
        <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-text truncate pr-2 sm:pr-4">{title}</h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <LanguageSelect className="hidden sm:flex" />

        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={cn(
              "p-2 relative text-muted hover:text-primary transition-colors hover:bg-surface rounded-full outline-none",
              showNotifications && "bg-surface text-primary"
            )}
            type="button"
            aria-label={t('topBar.notifications')}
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
                  <h3 className="font-bold text-text">{t('topBar.notifications')}</h3>
                  <button type="button" className="text-xs text-primary font-bold hover:underline">
                    {t('topBar.markAllRead')}
                  </button>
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
                  <button type="button" className="text-sm font-bold text-muted hover:text-primary transition-colors">
                    {t('topBar.viewAllNotifications')}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="h-6 w-px bg-border hidden sm:block"></div>

        <div className="relative" ref={userMenuRef}>
          <div
            onClick={() => setShowUserMenu(!showUserMenu)}
            onKeyDown={(e) => e.key === 'Enter' && setShowUserMenu(!showUserMenu)}
            role="button"
            tabIndex={0}
            className={cn(
              "flex items-center gap-2 cursor-pointer hover:bg-surface px-2 py-1 rounded-full transition-colors outline-none",
              showUserMenu && "bg-surface"
            )}
          >
            <div className="relative">
              <img src={user?.avatar} alt="" className="w-8 h-8 rounded-full border border-border shrink-0" />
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
                  <p className="text-xs text-muted truncate">{roleLabel}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu(false);
                    navigate(role === 'Admin' ? '/admin/settings' : '/registrar/settings');
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-text hover:bg-surface transition-colors"
                >
                  <Settings size={18} className="text-muted" />
                  {t('topBar.settings')}
                </button>

                <div className="h-px bg-border my-1"></div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-accent hover:bg-accent/5 transition-colors"
                >
                  <LogOut size={18} />
                  {t('topBar.signOut')}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
