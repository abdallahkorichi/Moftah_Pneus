import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarDays, Plus, Lock, Archive, AlertTriangle, Trash2, X } from 'lucide-react';
import api from '../../services/api';

function ConfirmModal({ title, message, confirmLabel = 'Confirmer', danger = true, onConfirm, onCancel, loading }) {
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
            Annuler
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-5 py-2 rounded-xl text-white text-xs font-bold shadow-xs cursor-pointer ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-600 hover:bg-amber-700'}`}
          >
            {loading ? 'En cours...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PeriodsPage() {
  const { t } = useTranslation();
  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(true);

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

  // Archive Drill-down Modal
  const [archiveModalPeriod, setArchiveModalPeriod] = useState(null);
  const [archiveRegistrations, setArchiveRegistrations] = useState([]);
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
        setOpenError('Une période d\'inscription est déjà active. Veuillez la fermer avant d\'en ouvrir une nouvelle.');
      } else {
        setOpenError(err.response?.data?.message || 'Erreur lors de l\'ouverture.');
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
      alert(err.response?.data?.message || 'Erreur lors de la fermeture.');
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
      alert(err.response?.data?.message || 'Erreur lors de la suppression.');
    } finally {
      setDeleting(false);
    }
  };

  const openArchive = async (period) => {
    setArchiveModalPeriod(period);
    setLoadingArchive(true);
    try {
      const res = await api.get(`/admin/periods/${period._id}/registrations`);
      setArchiveRegistrations(res.data?.data?.registrations || []);
    } catch (err) {
      console.error('Failed to load archive:', err);
    } finally {
      setLoadingArchive(false);
    }
  };

  const activePeriod = periods.find((p) => p.status === 'active');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">{t('admin.periods')}</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Gestion des périodes d'inscription et conservation des archives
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
                Période Active en Cours
              </span>
              <h3 className="text-lg font-black text-gray-900 mt-1">{activePeriod.name}</h3>
              <p className="text-xs text-emerald-800 opacity-90 mt-0.5">
                Ouverte le {new Date(activePeriod.openedAt).toLocaleString()} par {activePeriod.openedBy?.fullName}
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
          <h3 className="font-bold text-base text-gray-900">Historique des Périodes</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
              <tr>
                <th className="px-5 py-3 text-start">Nom de la période</th>
                <th className="px-5 py-3 text-start">Statut</th>
                <th className="px-5 py-3 text-start">Date d'ouverture</th>
                <th className="px-5 py-3 text-start">Date de fermeture</th>
                <th className="px-5 py-3 text-end">{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {loading ? (
                <tr><td colSpan={5} className="py-12 text-center text-xs text-gray-400">Chargement des périodes...</td></tr>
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
                        {period.status === 'active' ? 'Active' : 'Fermée'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-500">
                      {new Date(period.openedAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-500">
                      {period.closedAt ? new Date(period.closedAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-end space-x-1 rtl:space-x-reverse">
                      {/* View archive */}
                      <button
                        onClick={() => openArchive(period)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        <Archive className="w-3.5 h-3.5" />
                        <span>Consulter</span>
                      </button>
                      {/* Delete (only closed periods) */}
                      {period.status === 'closed' && (
                        <button
                          onClick={() => setDeleteTarget(period)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                          title="Supprimer cette archive"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Supprimer</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={5} className="py-12 text-center text-xs text-gray-400">Aucune période enregistrée.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirm Delete Period */}
      {deleteTarget && (
        <ConfirmModal
          title="Supprimer cette archive ?"
          message={`Vous êtes sur le point de supprimer définitivement la période "${deleteTarget.name}" ainsi que TOUTES ses inscriptions. Cette action est irréversible.`}
          confirmLabel="Oui, supprimer l'archive"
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
                  Nom ou Identifiant de la Période *
                </label>
                <input
                  type="text" required
                  value={newPeriodName}
                  onChange={(e) => setNewPeriodName(e.target.value)}
                  placeholder="ex: Période 1 - Décembre 2026"
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
                <p className="text-[11px] text-gray-400 mt-1">Une seule période peut être active simultanément.</p>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                <button type="button" onClick={() => setOpenModalOpen(false)} className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700">
                  {t('admin.cancel')}
                </button>
                <button type="submit" disabled={opening} className="px-5 py-2 rounded-xl bg-brand-red hover:bg-brand-red-hover text-white text-xs font-bold shadow-xs cursor-pointer">
                  {opening ? 'Ouverture...' : 'Ouvrir la période'}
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
          confirmLabel="Oui, fermer la période"
          danger={true}
          onConfirm={handleClosePeriod}
          onCancel={() => setCloseModalPeriod(null)}
          loading={closing}
        />
      )}

      {/* Modal: Archive Drilldown */}
      {archiveModalPeriod && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <div>
                <h3 className="font-extrabold text-base text-gray-900">Archive : {archiveModalPeriod.name}</h3>
                <p className="text-xs text-gray-500">{archiveRegistrations.length} enregistrements préservés</p>
              </div>
              <button onClick={() => setArchiveModalPeriod(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2">
              {loadingArchive ? (
                <div className="py-12 text-center text-xs text-gray-400">Chargement des archives...</div>
              ) : archiveRegistrations.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {archiveRegistrations.map((reg) => (
                    <div key={reg._id} className="py-3 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <p className="font-bold text-gray-900">{reg.fullName}</p>
                        <p className="font-mono text-gray-600">{reg.vehicleRegistration} • {reg.phoneNumber}</p>
                      </div>
                      <div className="text-end font-mono">
                        <p className="font-bold text-brand-red">{reg.tyreSnapshot?.brand} {reg.tyreSnapshot?.dimensions}</p>
                        <p className="text-[10px] text-gray-400">{new Date(reg.registeredAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-gray-400">Aucun enregistrement dans cette archive.</div>
              )}
            </div>
            <div className="flex justify-end pt-3 border-t border-gray-100">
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
