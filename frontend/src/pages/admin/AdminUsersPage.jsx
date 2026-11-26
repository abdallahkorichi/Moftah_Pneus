import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { UserPlus, Trash2, AlertTriangle, X } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

function ConfirmModal({ title, message, confirmLabel, cancelLabel, loadingLabel, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-5 text-center">
        <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto border-4 border-red-100">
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
            className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            {loading ? loadingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  const { t, i18n } = useTranslation();
  const { admin: currentAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const dateLocale = i18n.language === 'ar' ? 'ar-DZ' : i18n.language === 'en' ? 'en-GB' : 'fr-FR';

  // Create Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ fullName: '', email: '', password: '', role: 'admin' });
  const [saving, setSaving] = useState(false);
  const [createError, setCreateError] = useState('');

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch admin users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setCreateError('');
    try {
      await api.post('/admin/users', createForm);
      setIsModalOpen(false);
      setCreateForm({ fullName: '', email: '', password: '', role: 'admin' });
      fetchUsers();
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === 'EMAIL_EXISTS') {
        setCreateError(t('admin.errEmailExists'));
      } else {
        setCreateError(err.response?.data?.errors?.[0]?.message || err.response?.data?.message || t('admin.errCreateUser'));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (user) => {
    if (user._id === currentAdmin?._id) {
      alert(t('admin.cannotDeactivateSelf'));
      return;
    }
    try {
      await api.patch(`/admin/users/${user._id}/status`, { isActive: !user.isActive });
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || t('admin.errUpdate'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/users/${deleteTarget._id}`);
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || t('admin.errDelete'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">{t('admin.users')}</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {t('admin.usersSubtitle')}
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-red hover:bg-brand-red-hover text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>{t('admin.addUser')}</span>
        </button>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
              <tr>
                <th className="px-5 py-3 text-start">{t('admin.colFullName')}</th>
                <th className="px-5 py-3 text-start">{t('admin.email')}</th>
                <th className="px-5 py-3 text-start">{t('admin.colRole')}</th>
                <th className="px-5 py-3 text-start">{t('admin.status')}</th>
                <th className="px-5 py-3 text-start">{t('admin.colCreatedAt')}</th>
                <th className="px-5 py-3 text-end">{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {loading ? (
                <tr><td colSpan={6} className="py-12 text-center text-xs text-gray-400">{t('common.loading')}</td></tr>
              ) : users.length > 0 ? (
                users.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-gray-900">{u.fullName}</td>
                    <td className="px-5 py-3.5 text-gray-600 font-mono text-xs">{u.email}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        u.role === 'owner'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}>
                        {u.role === 'owner' ? t('admin.roleOwner') : t('admin.roleAdmin')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                        {u.isActive ? t('admin.userActive') : t('admin.userInactive')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-400">{new Date(u.createdAt).toLocaleDateString(dateLocale)}</td>
                    <td className="px-5 py-3.5 text-end space-x-1 rtl:space-x-reverse">
                      {u._id !== currentAdmin?._id && (
                        <>
                          <button
                            onClick={() => handleToggleStatus(u)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                              u.isActive
                                ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                            }`}
                          >
                            {u.isActive ? t('admin.deactivate') : t('admin.activate')}
                          </button>
                          {u.role !== 'owner' && (
                            <button
                              onClick={() => setDeleteTarget(u)}
                              className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                              title={t('admin.deletePermanent')}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={6} className="py-12 text-center text-xs text-gray-400">{t('admin.noUsersFound')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirm Delete Admin */}
      {deleteTarget && (
        <ConfirmModal
          title={t('admin.deleteUserTitle')}
          message={t('admin.deleteUserMessage', { name: deleteTarget.fullName, email: deleteTarget.email })}
          confirmLabel={t('admin.deleteUserConfirm')}
          cancelLabel={t('admin.cancel')}
          loadingLabel={t('admin.deleting')}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}

      {/* Modal: Create Admin */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-base text-gray-900">{t('admin.addUser')}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            {createError && (
              <div className="p-3 bg-red-50 border border-red-200 text-brand-red rounded-xl text-xs font-semibold">{createError}</div>
            )}
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{t('register.fullName')} *</label>
                <input
                  type="text" required
                  value={createForm.fullName}
                  onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })}
                  placeholder={t('register.fullNamePlaceholder')}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{t('admin.email')} *</label>
                <input
                  type="email" required
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  placeholder="ex: admin@moftahpneus.dz"
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{t('admin.tempPasswordLabel')} *</label>
                <input
                  type="password" required minLength={8}
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  placeholder={t('admin.min8CharsPlaceholder')}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{t('admin.colRole')} *</label>
                <select
                  value={createForm.role}
                  onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-sm"
                >
                  <option value="admin">{t('admin.roleAdminOption')}</option>
                  <option value="owner">{t('admin.roleOwnerOption')}</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700">
                  {t('admin.cancel')}
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-brand-red hover:bg-brand-red-hover text-white text-xs font-bold shadow-xs cursor-pointer">
                  {saving ? t('admin.creatingUser') : t('admin.createUserBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
