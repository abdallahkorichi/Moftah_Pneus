import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  ClipboardList,
  Disc3,
  CalendarDays,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LanguageSelector from '../components/common/LanguageSelector';
import logoAdmin from '../assets/logos/logo-admin.png';

export default function AdminLayout() {
  const { t } = useTranslation();
  const { admin, logout, isOwner } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const navItems = [
    { path: '/admin/dashboard', label: t('admin.dashboard'), icon: LayoutDashboard },
    { path: '/admin/registrations', label: t('admin.registrations'), icon: ClipboardList },
    { path: '/admin/tyres', label: t('admin.tyres'), icon: Disc3 },
    { path: '/admin/periods', label: t('admin.periods'), icon: CalendarDays },
    { path: '/admin/settings', label: t('admin.settings'), icon: Settings },
    ...(isOwner
      ? [{ path: '/admin/users', label: t('admin.users'), icon: Users }]
      : []),
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden bg-brand-dark text-white px-4 py-3 flex items-center justify-between sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-2">
          <img src={logoAdmin} alt="Moftah Pneus" className="h-10 w-auto object-contain" />
          <span className="font-bold text-sm tracking-wide">{t('admin.adminLabel')}</span>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSelector />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-md hover:bg-gray-800 text-gray-300"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 start-0 z-40 w-64 bg-brand-dark text-gray-300 flex flex-col transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0 rtl:translate-x-full rtl:md:translate-x-0'
        }`}
      >
        {/* Brand header */}
        <div className="p-5 border-b border-gray-800 flex items-center gap-3">
          <img src={logoAdmin} alt="Moftah Pneus" className="h-12 w-auto object-contain" />
          <div>
            <h1 className="font-extrabold text-sm text-white tracking-wider">MOFTAH PNEUS</h1>
            <p className="text-[10px] text-red-400 font-semibold uppercase tracking-wider">
              {isOwner ? t('admin.roleOwner') : t('admin.roleAdmin')}
            </p>
          </div>
        </div>

        {/* Links */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  active
                    ? 'bg-brand-red text-white shadow-sm'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User footer & logout */}
        <div className="p-4 border-t border-gray-800 bg-gray-900/50">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-brand-red/20 text-brand-red border border-brand-red/30 flex items-center justify-center font-bold text-sm">
              {admin?.fullName?.charAt(0) || 'A'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-white truncate">{admin?.fullName}</p>
              <p className="text-xs text-gray-500 truncate">{admin?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-gray-400 hover:text-white hover:bg-red-500/10 hover:border-red-500/30 border border-gray-800 transition-all"
          >
            <LogOut className="w-4 h-4 text-brand-red" />
            <span>{t('nav.logout')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top desktop bar */}
        <header className="hidden md:flex bg-white border-b border-gray-200 h-16 px-6 items-center justify-between sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>
              {t('admin.secureSession')} ({admin?.role === 'owner' ? t('admin.roleOwner') : t('admin.roleAdmin')})
            </span>
          </div>
          <div className="flex items-center gap-4">
            <LanguageSelector />
          </div>
        </header>

        {/* Main page view */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
