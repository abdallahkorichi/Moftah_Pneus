import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Edit2, Eye, X, AlertCircle } from 'lucide-react';
import api from '../../services/api';

export default function RegistrationsPage() {
  const { t, i18n } = useTranslation();
  const [registrations, setRegistrations] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(true);

  const dateLocale = i18n.language === 'ar' ? 'ar-DZ' : i18n.language === 'en' ? 'en-GB' : 'fr-FR';

  // Filters
  const [search, setSearch] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [sortOrder, setSortOrder] = useState('asc'); // default oldest first

  // Modals
  const [detailReg, setDetailReg] = useState(null);
  const [editingReg, setEditingReg] = useState(null);
  const [editForm, setEditForm] = useState({
    fullName: '',
    vehicleRegistration: '',
    phoneNumber: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');

  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/registrations', {
        params: {
          search: search || undefined,
          period: selectedPeriod || undefined,
          order: sortOrder,
        },
      });
      setRegistrations(res.data?.data?.registrations || []);
    } catch (err) {
      console.error('Failed to fetch registrations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    async function loadPeriods() {
      try {
        const res = await api.get('/admin/periods');
        setPeriods(res.data?.data || []);
      } catch (err) {
        console.error('Failed to load periods:', err);
      }
    }
    loadPeriods();
  }, []);

  useEffect(() => {
    fetchRegistrations();
  }, [search, selectedPeriod, sortOrder]);

  const openEditModal = (reg) => {
    setEditingReg(reg);
    setEditForm({
      fullName: reg.fullName,
      vehicleRegistration: reg.vehicleRegistration,
      phoneNumber: reg.phoneNumber,
    });
    setEditError('');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSavingEdit(true);
    setEditError('');

    try {
      await api.patch(`/admin/registrations/${editingReg._id}`, editForm);
      setEditingReg(null);
      fetchRegistrations();
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === 'DUPLICATE_REGISTRATION') {
        setEditError(t('register.duplicateMessage'));
      } else if (err.response?.data?.errors?.[0]) {
        const firstErr = err.response.data.errors[0];
        if (firstErr.field === 'phoneNumber') setEditError(t('register.errInvalidPhone'));
        else if (firstErr.field === 'vehicleRegistration') setEditError(t('register.errInvalidMatricule'));
        else if (firstErr.field === 'fullName') setEditError(t('register.errInvalidFullName'));
        else setEditError(firstErr.message || t('admin.errUpdate'));
      } else {
        setEditError(t('admin.errUpdate'));
      }
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">{t('admin.registrations')}</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {t('admin.registrationsSubtitle')}
          </p>
        </div>
        {!loading && (
          <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold self-start sm:self-auto">
            {t('admin.totalClientsCount', { count: registrations.length })}
          </span>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute start-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('admin.regSearchPlaceholder')}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl ps-9 pe-4 py-2 text-sm text-gray-800 outline-hidden"
          />
        </div>

        {/* Filter by period */}
        <select
          value={selectedPeriod}
          onChange={(e) => setSelectedPeriod(e.target.value)}
          className="w-full sm:w-auto bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm font-medium text-gray-700 outline-hidden"
        >
          <option value="">{t('admin.allPeriods')}</option>
          {periods.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name} ({p.status === 'active' ? t('admin.active') : t('admin.closed')})
            </option>
          ))}
        </select>

        {/* Sort order toggle */}
        <button
          onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          className="w-full sm:w-auto px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
        >
          {sortOrder === 'asc' ? t('admin.sortOldestFirst') : t('admin.sortNewestFirst')}
        </button>
      </div>

      {/* Registrations Table (All clients in one page, numbered 1 to last) */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
              <tr>
                <th className="px-4 py-3 text-start w-14">{t('admin.colNumber')}</th>
                <th className="px-5 py-3 text-start">{t('admin.colClient')}</th>
                <th className="px-5 py-3 text-start">{t('admin.colMatricule')}</th>
                <th className="px-5 py-3 text-start">{t('admin.colPhone')}</th>
                <th className="px-5 py-3 text-start">{t('admin.colTyreModel')}</th>
                <th className="px-4 py-3 text-center">{t('admin.colQuantity')}</th>
                <th className="px-5 py-3 text-start">{t('admin.colPeriod')}</th>
                <th className="px-5 py-3 text-start">{t('admin.date')}</th>
                <th className="px-5 py-3 text-end">{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-xs text-gray-400">
                    {t('common.loading')}
                  </td>
                </tr>
              ) : registrations.length > 0 ? (
                registrations.map((reg, idx) => {
                  const rowNumber = sortOrder === 'asc' ? idx + 1 : registrations.length - idx;
                  return (
                    <tr key={reg._id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-gray-500">
                        <span className="inline-flex items-center justify-center min-w-[28px] h-6 px-1.5 rounded-md bg-gray-100 text-gray-700">
                          {rowNumber}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-gray-900">{reg.fullName}</td>
                      <td className="px-5 py-3.5 font-mono font-bold uppercase text-gray-800" dir="ltr">
                        {reg.vehicleRegistration}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600" dir="ltr">{reg.phoneNumber}</td>
                      <td className="px-5 py-3.5">
                        <div className="text-xs">
                          <span className="font-bold text-gray-900">{reg.tyreSnapshot?.brand}</span>{' '}
                          <span className="text-brand-red font-mono font-bold" dir="ltr">{reg.tyreSnapshot?.dimensions}</span>
                        </div>
                        <div className="text-[10px] text-gray-400 font-mono">{reg.tyreSnapshot?.model}</div>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className="inline-flex items-center justify-center min-w-[28px] h-6 px-2 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 font-mono text-xs font-bold">
                          {reg.quantity || 1}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          reg.period?.status === 'active'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {reg.period?.name || t('admin.colPeriod')}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-gray-400 whitespace-nowrap">
                        {new Date(reg.registeredAt).toLocaleString(dateLocale)}
                      </td>
                      <td className="px-5 py-3.5 text-end space-x-2 rtl:space-x-reverse whitespace-nowrap">
                        <button
                          onClick={() => setDetailReg(reg)}
                          className="p-1.5 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
                          title={t('admin.details')}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(reg)}
                          className="p-1.5 text-gray-500 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                          title={t('admin.edit')}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-xs text-gray-400">
                    {t('admin.noMatchingRegistrations')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: View Details */}
      {detailReg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-base text-gray-900">{t('admin.regDetailsTitle')}</h3>
              <button onClick={() => setDetailReg(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="bg-gray-50 p-3.5 rounded-xl space-y-1">
                <span className="text-xs text-gray-500">{t('register.fullName')}</span>
                <p className="font-bold text-gray-900">{detailReg.fullName}</p>
              </div>

              <div className="bg-gray-50 p-3.5 rounded-xl space-y-1">
                <span className="text-xs text-gray-500">{t('admin.vehicleMatricule')}</span>
                <p className="font-mono font-bold text-gray-900" dir="ltr">{detailReg.vehicleRegistration}</p>
              </div>

              <div className="bg-gray-50 p-3.5 rounded-xl space-y-1">
                <span className="text-xs text-gray-500">{t('register.phone')}</span>
                <p className="font-bold text-gray-900" dir="ltr">{detailReg.phoneNumber}</p>
              </div>

              <div className="bg-gray-50 p-3.5 rounded-xl space-y-1">
                <span className="text-xs text-gray-500">{t('admin.tyreSnapshotLabel')}</span>
                <p className="font-bold text-gray-900">
                  {detailReg.tyreSnapshot?.brand} {detailReg.tyreSnapshot?.model}
                </p>
                <p className="font-mono font-bold text-brand-red text-xs" dir="ltr">
                  {detailReg.tyreSnapshot?.dimensions}
                </p>
              </div>

              <div className="bg-gray-50 p-3.5 rounded-xl space-y-1">
                <span className="text-xs text-gray-500">{t('admin.colQuantity')}</span>
                <p className="font-mono font-bold text-gray-900">{detailReg.quantity || 1}</p>
              </div>

              <div className="text-xs text-gray-400 space-y-0.5 pt-2">
                <p>{t('admin.registeredAtLabel')} {new Date(detailReg.registeredAt).toLocaleString(dateLocale)}</p>
                {detailReg.updatedAt && (
                  <p>{t('admin.updatedAtLabel')} {new Date(detailReg.updatedAt).toLocaleString(dateLocale)}</p>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setDetailReg(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl"
              >
                {t('admin.close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Edit Registration */}
      {editingReg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-base text-gray-900">{t('admin.editRegTitle')}</h3>
              <button onClick={() => setEditingReg(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {editError && (
              <div className="p-3 bg-red-50 border border-red-200 text-brand-red rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{editError}</span>
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{t('admin.clientNameLabel')} *</label>
                <input
                  type="text"
                  required
                  value={editForm.fullName}
                  onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{t('admin.colMatricule')} *</label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  value={editForm.vehicleRegistration}
                  onChange={(e) => setEditForm({ ...editForm, vehicleRegistration: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{t('admin.colPhone')} *</label>
                <input
                  type="tel"
                  required
                  dir="ltr"
                  value={editForm.phoneNumber}
                  onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingReg(null)}
                  className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50"
                >
                  {t('admin.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-5 py-2 rounded-xl bg-brand-red hover:bg-brand-red-hover text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  {savingEdit ? t('admin.saving') : t('admin.save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
