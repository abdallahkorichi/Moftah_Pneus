import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Filter, Edit2, Eye, X, Check, AlertCircle } from 'lucide-react';
import api from '../../services/api';

export default function RegistrationsPage() {
  const { t } = useTranslation();
  const [registrations, setRegistrations] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(true);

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
      if (err.response?.data?.code === 'DUPLICATE_REGISTRATION') {
        setEditError('Ce matricule est déjà enregistré pour cette période.');
      } else {
        setEditError(err.response?.data?.message || 'Erreur lors de la modification.');
      }
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">{t('admin.registrations')}</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Suivi des demandes d'enregistrement des clients (tri par défaut : plus anciens en premier)
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute start-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par matricule, nom du client ou téléphone..."
            className="w-full bg-gray-50 border border-gray-200 rounded-xl ps-9 pe-4 py-2 text-sm text-gray-800 outline-hidden"
          />
        </div>

        {/* Filter by period */}
        <select
          value={selectedPeriod}
          onChange={(e) => setSelectedPeriod(e.target.value)}
          className="w-full sm:w-auto bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm font-medium text-gray-700 outline-hidden"
        >
          <option value="">Toutes les périodes</option>
          {periods.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name} ({p.status === 'active' ? 'Active' : 'Fermée'})
            </option>
          ))}
        </select>

        {/* Sort order toggle */}
        <button
          onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          className="w-full sm:w-auto px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
        >
          {sortOrder === 'asc' ? '📅 Plus anciens en 1er' : '📅 Plus récents en 1er'}
        </button>
      </div>

      {/* Registrations Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
              <tr>
                <th className="px-5 py-3 text-start">Client</th>
                <th className="px-5 py-3 text-start">Matricule</th>
                <th className="px-5 py-3 text-start">Téléphone</th>
                <th className="px-5 py-3 text-start">Modèle de pneu</th>
                <th className="px-5 py-3 text-start">Période</th>
                <th className="px-5 py-3 text-start">Date</th>
                <th className="px-5 py-3 text-end">{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-gray-400">
                    Chargement des enregistrements...
                  </td>
                </tr>
              ) : registrations.length > 0 ? (
                registrations.map((reg) => (
                  <tr key={reg._id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-gray-900">{reg.fullName}</td>
                    <td className="px-5 py-3.5 font-mono font-bold uppercase text-gray-800">
                      {reg.vehicleRegistration}
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">{reg.phoneNumber}</td>
                    <td className="px-5 py-3.5">
                      <div className="text-xs">
                        <span className="font-bold text-gray-900">{reg.tyreSnapshot?.brand}</span>{' '}
                        <span className="text-brand-red font-mono font-bold">{reg.tyreSnapshot?.dimensions}</span>
                      </div>
                      <div className="text-[10px] text-gray-400 font-mono">{reg.tyreSnapshot?.model}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        reg.period?.status === 'active'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {reg.period?.name || 'Période'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-400 whitespace-nowrap">
                      {new Date(reg.registeredAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-end space-x-2 rtl:space-x-reverse whitespace-nowrap">
                      <button
                        onClick={() => setDetailReg(reg)}
                        className="p-1.5 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
                        title="Détails"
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
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-gray-400">
                    Aucun enregistrement correspondant.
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
              <h3 className="font-extrabold text-base text-gray-900">Détails de l'enregistrement</h3>
              <button onClick={() => setDetailReg(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="bg-gray-50 p-3.5 rounded-xl space-y-1">
                <span className="text-xs text-gray-500">Nom complet</span>
                <p className="font-bold text-gray-900">{detailReg.fullName}</p>
              </div>

              <div className="bg-gray-50 p-3.5 rounded-xl space-y-1">
                <span className="text-xs text-gray-500">Matricule du véhicule</span>
                <p className="font-mono font-bold text-gray-900">{detailReg.vehicleRegistration}</p>
              </div>

              <div className="bg-gray-50 p-3.5 rounded-xl space-y-1">
                <span className="text-xs text-gray-500">Numéro de téléphone</span>
                <p className="font-bold text-gray-900">{detailReg.phoneNumber}</p>
              </div>

              <div className="bg-gray-50 p-3.5 rounded-xl space-y-1">
                <span className="text-xs text-gray-500">Pneu (Snapshot historique)</span>
                <p className="font-bold text-gray-900">
                  {detailReg.tyreSnapshot?.brand} {detailReg.tyreSnapshot?.model}
                </p>
                <p className="font-mono font-bold text-brand-red text-xs">
                  {detailReg.tyreSnapshot?.dimensions} (Réf: {detailReg.tyreSnapshot?.reference})
                </p>
              </div>

              <div className="text-xs text-gray-400 space-y-0.5 pt-2">
                <p>Date d'inscription : {new Date(detailReg.registeredAt).toLocaleString()}</p>
                {detailReg.updatedAt && (
                  <p>Dernière modification : {new Date(detailReg.updatedAt).toLocaleString()}</p>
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
              <h3 className="font-extrabold text-base text-gray-900">Correction d'information</h3>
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
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Nom du client *</label>
                <input
                  type="text"
                  required
                  value={editForm.fullName}
                  onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Matricule *</label>
                <input
                  type="text"
                  required
                  value={editForm.vehicleRegistration}
                  onChange={(e) => setEditForm({ ...editForm, vehicleRegistration: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Téléphone *</label>
                <input
                  type="tel"
                  required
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
                  {savingEdit ? 'Enregistrement...' : t('admin.save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
