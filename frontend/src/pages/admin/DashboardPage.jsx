import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Disc3,
  CalendarDays,
  ClipboardList,
  ArrowRight,
  ArrowLeft,
  CalendarCheck,
} from 'lucide-react';
import api from '../../services/api';

export default function DashboardPage() {
  const { t, i18n } = useTranslation();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const isRtl = i18n.language === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const dateLocale = i18n.language === 'ar' ? 'ar-DZ' : i18n.language === 'en' ? 'en-GB' : 'fr-FR';

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const res = await api.get('/admin/dashboard');
        setStats(res.data?.data);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-red mx-auto mb-3"></div>
        <p className="text-xs text-gray-500">{t('common.loading')}</p>
      </div>
    );
  }

  const activePeriod = stats?.period?.activePeriod;

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">{t('admin.dashboard')}</h1>
        <p className="text-xs text-gray-500 mt-1">{t('admin.dashboardSubtitle')}</p>
      </div>

      {/* Active Period Status Banner */}
      <div className={`p-6 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
        activePeriod
          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
          : 'bg-amber-50 border-amber-200 text-amber-950'
      }`}>
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
            activePeriod ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
          }`}>
            <CalendarDays className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider">
                {t('admin.statPeriodStatus')} :
              </span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-black ${
                activePeriod ? 'bg-emerald-200 text-emerald-900' : 'bg-amber-200 text-amber-900'
              }`}>
                {activePeriod ? t('admin.active') : t('admin.closed')}
              </span>
            </div>
            <h2 className="text-lg font-extrabold mt-0.5">
              {activePeriod ? activePeriod.name : t('admin.noActivePeriod')}
            </h2>
            {activePeriod?.openedAt && (
              <p className="text-xs opacity-75">
                {t('admin.openedOnBy', {
                  date: new Date(activePeriod.openedAt).toLocaleDateString(dateLocale),
                  name: activePeriod.openedBy?.fullName || '',
                })}
              </p>
            )}
          </div>
        </div>

        <Link
          to="/admin/periods"
          className="px-4 py-2 bg-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all border border-gray-200 text-gray-800"
        >
          {t('admin.managePeriods')}
        </Link>
      </div>

      {/* 4 Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Active Period Registrations */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200/90 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">{t('admin.statRegistrations')}</p>
            <p className="text-2xl font-black text-gray-900 mt-0.5">
              {stats?.counts?.currentPeriodRegistrations ?? 0}
            </p>
          </div>
        </div>

        {/* Total Historical Registrations */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200/90 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">{t('admin.statTotalRegistrations')}</p>
            <p className="text-2xl font-black text-gray-900 mt-0.5">
              {stats?.counts?.totalRegistrations ?? 0}
            </p>
          </div>
        </div>

        {/* Available Tyres */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200/90 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <Disc3 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">{t('admin.statAvailableTyres')}</p>
            <p className="text-2xl font-black text-gray-900 mt-0.5">
              {stats?.counts?.availableTyres ?? 0}
            </p>
          </div>
        </div>

        {/* Total Tyres Models */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200/90 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
            <Disc3 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">{t('admin.statTotalTyres')}</p>
            <p className="text-2xl font-black text-gray-900 mt-0.5">
              {stats?.counts?.totalTyres ?? 0}
            </p>
          </div>
        </div>
      </div>

      {/* Recent Registrations Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-gray-200 flex items-center justify-between">
          <h3 className="font-bold text-base text-gray-900">{t('admin.recentRegistrations')}</h3>
          <Link
            to="/admin/registrations"
            className="text-xs font-bold text-brand-red hover:text-brand-red-hover inline-flex items-center gap-1"
          >
            <span>{t('admin.viewAll')}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
              <tr>
                <th className="px-5 py-3 text-start">{t('admin.colClient')}</th>
                <th className="px-5 py-3 text-start">{t('admin.colMatricule')}</th>
                <th className="px-5 py-3 text-start">{t('admin.colPhone')}</th>
                <th className="px-5 py-3 text-start">{t('admin.colTyre')}</th>
                <th className="px-4 py-3 text-center">{t('admin.colQuantity')}</th>
                <th className="px-5 py-3 text-start">{t('admin.date')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {stats?.recentRegistrations?.length > 0 ? (
                stats.recentRegistrations.map((reg) => (
                  <tr key={reg._id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-5 py-3.5 text-gray-900 font-bold">{reg.fullName}</td>
                    <td className="px-5 py-3.5 font-mono font-bold text-gray-800 uppercase">{reg.vehicleRegistration}</td>
                    <td className="px-5 py-3.5 text-gray-600" dir="ltr">{reg.phoneNumber}</td>
                    <td className="px-5 py-3.5">
                      <span className="font-bold text-gray-900">{reg.tyreSnapshot?.brand}</span>{' '}
                      <span className="text-brand-red font-mono text-xs">{reg.tyreSnapshot?.dimensions}</span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex items-center justify-center min-w-[26px] h-6 px-2 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 font-mono text-xs font-bold">
                        {reg.quantity || 1}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-400">
                      {new Date(reg.registeredAt).toLocaleString(dateLocale)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-xs text-gray-400">
                    {t('admin.noRegistrationsYet')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
