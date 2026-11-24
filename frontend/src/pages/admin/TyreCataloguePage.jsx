import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Edit2, Trash2, Eye, EyeOff, Search, Disc3, Check, X } from 'lucide-react';
import api from '../../services/api';

export default function TyreCataloguePage() {
  const { t } = useTranslation();
  const [tyres, setTyres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTyre, setEditingTyre] = useState(null);
  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    width: '',
    aspectRatio: '',
    rimDiameter: '',
    reference: '',
    description: '',
    isAvailable: true,
  });
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchTyres = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/tyres', { params: { search: search || undefined } });
      setTyres(res.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch tyres:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTyres();
  }, [search]);

  const openAddModal = () => {
    setEditingTyre(null);
    setFormData({
      brand: '',
      model: '',
      width: '145',
      aspectRatio: '70',
      rimDiameter: '13',
      reference: '',
      description: '',
      isAvailable: true,
    });
    setModalError('');
    setIsModalOpen(true);
  };

  const openEditModal = (tyre) => {
    setEditingTyre(tyre);
    setFormData({
      brand: tyre.brand,
      model: tyre.model,
      width: tyre.width,
      aspectRatio: tyre.aspectRatio,
      rimDiameter: tyre.rimDiameter,
      reference: tyre.reference,
      description: tyre.description || '',
      isAvailable: tyre.isAvailable,
    });
    setModalError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalError('');

    try {
      if (editingTyre) {
        await api.patch(`/admin/tyres/${editingTyre._id}`, formData);
      } else {
        await api.post('/admin/tyres', formData);
      }
      setIsModalOpen(false);
      fetchTyres();
    } catch (err) {
      setModalError(err.response?.data?.errors?.[0]?.message || err.response?.data?.message || 'Erreur lors de l\'enregistrement.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailability = async (tyre) => {
    try {
      if (tyre.isAvailable) {
        await api.delete(`/admin/tyres/${tyre._id}`);
      } else {
        await api.patch(`/admin/tyres/${tyre._id}`, { isAvailable: true });
      }
      fetchTyres();
    } catch (err) {
      console.error('Failed to toggle tyre availability:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Add Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">{t('admin.tyres')}</h1>
          <p className="text-xs text-gray-500 mt-0.5">Gestion complète du catalogue de pneus</p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-red hover:bg-brand-red-hover text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t('admin.addTyre')}</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex items-center gap-3">
        <Search className="w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par marque, modèle ou référence..."
          className="w-full text-sm outline-hidden text-gray-800"
        />
      </div>

      {/* Tyres Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
              <tr>
                <th className="px-5 py-3 text-start">Marque</th>
                <th className="px-5 py-3 text-start">Modèle</th>
                <th className="px-5 py-3 text-start">Dimensions</th>
                <th className="px-5 py-3 text-start">Référence</th>
                <th className="px-5 py-3 text-start">{t('admin.status')}</th>
                <th className="px-5 py-3 text-end">{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-gray-400">
                    Chargement du catalogue...
                  </td>
                </tr>
              ) : tyres.length > 0 ? (
                tyres.map((tyre) => (
                  <tr key={tyre._id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-bold uppercase text-gray-900">{tyre.brand}</td>
                    <td className="px-5 py-3.5 text-gray-800 font-semibold">{tyre.model}</td>
                    <td className="px-5 py-3.5 font-mono font-extrabold text-brand-red">
                      {tyre.dimensions}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-gray-500">{tyre.reference}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        tyre.isAvailable
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-gray-100 text-gray-500 border border-gray-200'
                      }`}>
                        {tyre.isAvailable ? 'Disponible' : 'Masqué (Indisponible)'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-end space-x-2 rtl:space-x-reverse">
                      <button
                        onClick={() => openEditModal(tyre)}
                        className="p-1.5 text-gray-500 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                        title={t('admin.edit')}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleAvailability(tyre)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          tyre.isAvailable
                            ? 'text-gray-400 hover:text-amber-600 hover:bg-amber-50'
                            : 'text-emerald-600 hover:bg-emerald-50'
                        }`}
                        title={tyre.isAvailable ? 'Retirer du catalogue' : 'Rendre disponible'}
                      >
                        {tyre.isAvailable ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-gray-400">
                    Aucun pneu trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add / Edit Tyre */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-lg text-gray-900">
                {editingTyre ? t('admin.editTyre') : t('admin.addTyre')}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 bg-red-50 border border-red-200 text-brand-red rounded-xl text-xs font-semibold">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Marque *</label>
                  <input
                    type="text"
                    required
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    placeholder="ex: CONTINENTAL"
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Modèle *</label>
                  <input
                    type="text"
                    required
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    placeholder="ex: EcoContact 6"
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* 3 Split Dimension inputs */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Largeur (mm) *</label>
                  <input
                    type="number"
                    required
                    min={100}
                    max={405}
                    value={formData.width}
                    onChange={(e) => setFormData({ ...formData, width: e.target.value })}
                    placeholder="145"
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Hauteur (%) *</label>
                  <input
                    type="number"
                    required
                    min={25}
                    max={95}
                    value={formData.aspectRatio}
                    onChange={(e) => setFormData({ ...formData, aspectRatio: e.target.value })}
                    placeholder="70"
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Diamètre (") *</label>
                  <input
                    type="number"
                    required
                    min={10}
                    max={26}
                    value={formData.rimDiameter}
                    onChange={(e) => setFormData({ ...formData, rimDiameter: e.target.value })}
                    placeholder="13"
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Référence Code *</label>
                <input
                  type="text"
                  required
                  value={formData.reference}
                  onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                  placeholder="ex: EC6-14570R13"
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Description (Optionnelle)</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="availCheck"
                  checked={formData.isAvailable}
                  onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                  className="rounded text-brand-red focus:ring-brand-red h-4 w-4"
                />
                <label htmlFor="availCheck" className="text-xs font-semibold text-gray-700">
                  Rendre visible dans le catalogue public
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50"
                >
                  {t('admin.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-brand-red hover:bg-brand-red-hover text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  {saving ? 'Enregistrement...' : t('admin.save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
