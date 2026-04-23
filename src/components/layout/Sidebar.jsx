import React, { useEffect, useMemo } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, UserPlus, Search, Upload, Users, Video, BarChart3, MessageSquare, Settings, LogOut, X } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useLanguage } from '../../i18n/LanguageContext';
import LanguageSelect from '../../i18n/LanguageSelect';

export default function Sidebar({ isOpen, onClose }) {
  const { user, role, logout } = useAuthStore();
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    const wasAdmin = role === 'Admin';
    logout();
    navigate(wasAdmin ? '/admin/login' : '/login');
  };

  useEffect(() => {
    onClose();
  }, [location.pathname, onClose]);

  const registrarLinks = useMemo(
    () => [
      { label: t('nav.dashboard'), path: '/registrar/dashboard', icon: LayoutDashboard },
      { label: t('nav.registerPatient'), path: '/registrar/register', icon: UserPlus },
      { label: t('nav.searchPatient'), path: '/registrar/search', icon: Search },
      { label: t('nav.appointmentUpload'), path: '/registrar/upload', icon: Upload },
      { label: t('nav.settings'), path: '/registrar/settings', icon: Settings },
    ],
    [t]
  );

  const adminLinks = useMemo(
    () => [
      { label: t('nav.dashboard'), path: '/admin/dashboard', icon: LayoutDashboard },
      { label: t('nav.userManagement'), path: '/admin/users', icon: Users },
      { label: t('nav.cameraMonitoring'), path: '/admin/cameras', icon: Video },
      { label: t('nav.reports'), path: '/admin/reports', icon: BarChart3 },
      { label: t('nav.messaging'), path: '/admin/messaging', icon: MessageSquare },
      { label: t('nav.settings'), path: '/admin/settings', icon: Settings },
    ],
    [t]
  );

  const links = role === 'Admin' ? adminLinks : registrarLinks;
  const roleLabel = role ? t(`roles.${role}`) : '';

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed z-50 inset-y-0 left-0 w-[260px] lg:static lg:translate-x-0 h-full bg-primary flex flex-col justify-between shrink-0 shadow-2xl lg:shadow-xl transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex flex-col flex-1 overflow-hidden h-full">
          <div className="h-24 flex items-center justify-between px-6 border-b border-white/5 shrink-0 bg-white/5 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <img src="/logo-white.png" alt={t('sidebar.logoAlt')} className="h-14 w-auto drop-shadow-sm transition-transform hover:scale-105 duration-300" />
            </div>
            <button type="button" onClick={onClose} className="lg:hidden p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg">
              <X size={20} />
            </button>
          </div>

          <div className="px-4 py-3 border-b border-white/10 lg:hidden">
            <LanguageSelect
              variant="onDark"
              className="w-full justify-center"
              labelClassName="text-white/90"
              selectClassName="w-full max-w-none border-white/25 bg-white/10 text-white hover:bg-white/15 focus:ring-white/35"
            />
          </div>

          <nav className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={({ isActive: navActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative group ` +
                    (navActive
                      ? 'bg-white text-primary shadow-sm'
                      : 'text-white/90 hover:bg-white/10 hover:text-white')
                  }
                >
                  {({ isActive: navActive }) => (
                    <>
                      {navActive && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent rounded-l-xl"></div>
                      )}
                      <Icon size={20} className={navActive ? 'text-primary' : 'text-white/70 group-hover:text-white'} />
                      {link.label}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 bg-black/10 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <img src={user?.avatar} alt="" className="w-9 h-9 rounded-full border-2 border-white/20" />
              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-white text-sm font-semibold truncate">{user?.name}</span>
                <span className="text-white/70 text-xs font-medium truncate">{roleLabel}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              title={t('sidebar.signOutTitle')}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
