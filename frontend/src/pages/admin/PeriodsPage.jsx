import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarDays, Plus, Lock, Archive, AlertTriangle, Trash2, Search, X } from 'lucide-react';
import api from '../../services/api';

function ConfirmModal({ title, message, confirmLabel, cancelLabel, loadingLabel, danger = true, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-5 text-center">
        <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto border-4 ${danger ? 'bg-red-50 text-red-600 border-red-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h3 className="font-extrabold text-lg text-gray-900">{title}</h3>
          <p className="text-xs text-gray-600 leading-relaxed">{message}</p>
        </div>
        <div className="flex justify-center gap-3 pt-2">
          <button onClick={onCancel} className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50">
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-5 py-2 rounded-xl text-white text-xs font-bold shadow-xs cursor-pointer ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-600 hover:bg-amber-700'}`}
          >
            {loading ? loadingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PeriodsPage() {
  const { t, i18n } = useTranslation();
  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(true);

  const dateLocale = i18n.language === 'ar' ? 'ar-DZ' : i18n.language === 'en' ? 'en-GB' : 'fr-FR';

  // Open Period Modal
  const [openModalOpen, setOpenModalOpen] = useState(false);
  const [newPeriodName, setNewPeriodName] = useState('');
  const [opening, setOpening] = useState(false);
  const [openError, setOpenError] = useState('');

  // Close Confirmation Modal
  const [closeModalPeriod, setCloseModalPeriod] = useState(null);
  const [closing, setClosing] = useState(false);

  // Delete Period Confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Archive Drill-down Modal (all clients in one scrollable table)
  const [archiveModalPeriod, setArchiveModalPeriod] = useState(null);
  const [archiveRegistrations, setArchiveRegistrations] = useState([]);
  const [archiveSearch, setArchiveSearch] = useState('');
  const [loadingArchive, setLoadingArchive] = useState(false);

  const fetchPeriods = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/periods');
      setPeriods(res.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch periods:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPeriods(); }, []);

  const handleOpenPeriod = async (e) => {
    e.preventDefault();
    setOpening(true);
    setOpenError('');
    try {
      await api.post('/admin/periods', { name: newPeriodName });
      setOpenModalOpen(false);
      setNewPeriodName('');
      fetchPeriods();
    } catch (err) {
      if (err.response?.data?.code === 'ACTIVE_PERIOD_EXISTS') {
        setOpenError(t('admin.errActivePeriodExists'));
      } else {
        setOpenError(err.response?.data?.message || t('admin.errOpenPeriod'));
      }
    } finally {
      setOpening(false);
    }
  };

  const handleClosePeriod = async () => {
    if (!closeModalPeriod) return;
    setClosing(true);
    try {
      await api.post(`/admin/periods/${closeModalPeriod._id}/close`);
      setCloseModalPeriod(null);
      fetchPeriods();
    } catch (err) {
      alert(err.response?.data?.message || t('admin.errClosePeriod'));
    } finally {
      setClosing(false);
    }
  };

  const handleDeletePeriod = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/periods/${deleteTarget._id}`);
      setDeleteTarget(null);
      fetchPeriods();
    } catch (err) {
      if (err.response?.data?.code === 'CANNOT_DELETE_ACTIVE_PERIOD') {
        alert(t('admin.errCannotDeleteActivePeriod'));
      } else {
        alert(err.response?.data?.message || t('admin.errDelete'));
      }
    } finally {
      setDeleting(false);
    }
  };

  const fetchArchiveRegistrations = async (periodId, searchVal = archiveSearch) => {
    setLoadingArchive(true);
    try {
      const res = await api.get(`/admin/periods/${periodId}/registrations`, {
        params: {
          search: searchVal || undefined,
        },
      });
      setArchiveRegistrations(res.data?.data?.registrations || []);
    } catch (err) {
      console.error('Failed to load archive:', err);
    } finally {
      setLoadingArchive(false);
    }
  };

  const openArchive = (period) => {
    setArchiveSearch('');
    setArchiveModalPeriod(period);
  };

  useEffect(() => {
    if (archiveModalPeriod) {
      fetchArchiveRegistrations(archiveModalPeriod._id, archiveSearch);
    }
  }, [archiveModalPeriod, archiveSearch]);

  const activePeriod = periods.find((p) => p.status === 'active');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">{t('admin.periods')}</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {t('admin.periodsSubtitle')}
          </p>
        </div>
        {!activePeriod && (
          <button
            onClick={() => setOpenModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-red hover:bg-brand-red-hover text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('admin.openPeriod')}</span>
          </button>
        )}
      </div>

      {/* Active Period Banner */}
      {activePeriod && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-6 text-emerald-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center flex-shrink-0">
              <CalendarDays className="w-6 h-6" />
            </div>
            <div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-200 text-emerald-900">
                {t('admin.activePeriodBadge')}
              </span>
              <h3 className="text-lg font-black text-gray-900 mt-1">{activePeriod.name}</h3>
              <p className="text-xs text-emerald-800 opacity-90 mt-0.5">
                {t('admin.openedOnBy', {
                  date: new Date(activePeriod.openedAt).toLocaleString(dateLocale),
                  name: activePeriod.openedBy?.fullName || '',
                })}
              </p>
            </div>
          </div>
          <button
            onClick={() => setCloseModalPeriod(activePeriod)}
            className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>{t('admin.closePeriod')}</span>
          </button>
        </div>
      )}

      {/* All Periods Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h3 className="font-bold text-base text-gray-900">{t('admin.periodsHistory')}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
              <tr>
                <th className="px-5 py-3 text-start">{t('admin.colPeriodName')}</th>
                <th className="px-5 py-3 text-start">{t('admin.status')}</th>
                <th className="px-5 py-3 text-start">{t('admin.colOpenedAt')}</th>
                <th className="px-5 py-3 text-start">{t('admin.colClosedAt')}</th>
                <th className="px-5 py-3 text-end">{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {loading ? (
                <tr><td colSpan={5} className="py-12 text-center text-xs text-gray-400">{t('common.loading')}</td></tr>
              ) : periods.length > 0 ? (
                periods.map((period) => (
                  <tr key={period._id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-gray-900">{period.name}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        period.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-gray-100 text-gray-500 border border-gray-200'
                      }`}>
                        {period.status === 'active' ? t('admin.active') : t('admin.closed')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-500">
                      {new Date(period.openedAt).toLocaleString(dateLocale)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-500">
                      {period.closedAt ? new Date(period.closedAt).toLocaleString(dateLocale) : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-end space-x-1 rtl:space-x-reverse">
                      <button
                        onClick={() => openArchive(period)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        <Archive className="w-3.5 h-3.5" />
                        <span>{t('admin.consult')}</span>
                      </button>
                      {period.status === 'closed' && (
                        <button
                          onClick={() => setDeleteTarget(period)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                          title={t('admin.delete')}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{t('admin.delete')}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={5} className="py-12 text-center text-xs text-gray-400">{t('admin.noPeriodsFound')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirm Delete Period */}
      {deleteTarget && (
        <ConfirmModal
          title={t('admin.deletePeriodTitle')}
          message={t('admin.deletePeriodMessage', { name: deleteTarget.name })}
          confirmLabel={t('admin.deletePeriodConfirm')}
          cancelLabel={t('admin.cancel')}
          loadingLabel={t('admin.processing')}
          onConfirm={handleDeletePeriod}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}

      {/* Modal: Open Period */}
      {openModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-base text-gray-900">{t('admin.openPeriod')}</h3>
              <button onClick={() => setOpenModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            {openError && (
              <div className="p-3 bg-red-50 border border-red-200 text-brand-red rounded-xl text-xs font-semibold">{openError}</div>
            )}
            <form onSubmit={handleOpenPeriod} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  {t('admin.periodNameLabel')} *
                </label>
                <input
                  type="text" required
                  value={newPeriodName}
                  onChange={(e) => setNewPeriodName(e.target.value)}
                  placeholder={t('admin.periodNamePlaceholder')}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
                <p className="text-[11px] text-gray-400 mt-1">{t('admin.singleActivePeriodHint')}</p>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                <button type="button" onClick={() => setOpenModalOpen(false)} className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700">
                  {t('admin.cancel')}
                </button>
                <button type="submit" disabled={opening} className="px-5 py-2 rounded-xl bg-brand-red hover:bg-brand-red-hover text-white text-xs font-bold shadow-xs cursor-pointer">
                  {opening ? t('admin.openingPeriod') : t('admin.openPeriodBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Confirm Close Period */}
      {closeModalPeriod && (
        <ConfirmModal
          title={t('admin.closePeriod')}
          message={t('admin.confirmClose')}
          confirmLabel={t('admin.closePeriodConfirm')}
          cancelLabel={t('admin.cancel')}
          loadingLabel={t('admin.closingPeriod')}
          danger={true}
          onConfirm={handleClosePeriod}
          onCancel={() => setCloseModalPeriod(null)}
          loading={closing}
        />
      )}

      {/* Modal: Archive Drilldown */}
      {archiveModalPeriod && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 shadow-2xl space-y-4 max-h-[88vh] flex flex-col">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <div>
                <h3 className="font-extrabold text-base text-gray-900">
                  {t('admin.archiveTitle', { name: archiveModalPeriod.name })}
                </h3>
                <p className="text-xs text-gray-500">
                  {t('admin.archiveCount', { count: archiveRegistrations.length })}
                </p>
              </div>
              <button onClick={() => setArchiveModalPeriod(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search bar inside archive */}
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute start-3 top-2.5" />
              <input
                type="text"
                value={archiveSearch}
                onChange={(e) => setArchiveSearch(e.target.value)}
                placeholder={t('admin.archiveSearchPlaceholder')}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl ps-9 pe-4 py-2 text-xs text-gray-800 outline-hidden"
              />
            </div>

            <div className="flex-1 overflow-y-auto border border-gray-100 rounded-2xl">
              {loadingArchive ? (
                <div className="py-12 text-center text-xs text-gray-400">{t('common.loading')}</div>
              ) : archiveRegistrations.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-start text-xs">
                    <thead className="bg-gray-50 text-gray-500 uppercase font-semibold sticky top-0">
                      <tr>
                        <th className="px-4 py-2.5 text-start w-14">{t('admin.colNumber')}</th>
                        <th className="px-4 py-2.5 text-start">{t('admin.colClient')}</th>
                        <th className="px-4 py-2.5 text-start">{t('admin.colMatricule')}</th>
                        <th className="px-4 py-2.5 text-start">{t('admin.colPhone')}</th>
                        <th className="px-4 py-2.5 text-start">{t('admin.colTyreModel')}</th>
                        <th className="px-4 py-2.5 text-center">{t('admin.colQuantity')}</th>
                        <th className="px-4 py-2.5 text-end">{t('admin.date')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {archiveRegistrations.map((reg, idx) => (
                        <tr key={reg._id} className="hover:bg-gray-50/70 transition-colors">
                          <td className="px-4 py-2.5 font-mono font-bold text-gray-500">
                            <span className="inline-flex items-center justify-center min-w-[26px] h-6 px-1.5 rounded-md bg-gray-100 text-gray-700">
                              {idx + 1}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 font-bold text-gray-900">{reg.fullName}</td>
                          <td className="px-4 py-2.5 font-mono font-bold text-gray-700" dir="ltr">
                            {reg.vehicleRegistration}
                          </td>
                          <td className="px-4 py-2.5 text-gray-600" dir="ltr">{reg.phoneNumber}</td>
                          <td className="px-4 py-2.5 font-mono">
                            <span className="font-bold text-brand-red" dir="ltr">
                              {reg.tyreSnapshot?.brand} {reg.tyreSnapshot?.dimensions}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            <span className="inline-flex items-center justify-center min-w-[24px] h-5 px-1.5 rounded bg-blue-50 text-blue-700 font-mono font-bold">
                              {reg.quantity || 1}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-end text-gray-400 whitespace-nowrap">
                            {new Date(reg.registeredAt).toLocaleDateString(dateLocale)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-gray-400">{t('admin.noArchiveRegistrations')}</div>
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-gray-100">
              <button onClick={() => setArchiveModalPeriod(null)} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl">
                {t('admin.close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
