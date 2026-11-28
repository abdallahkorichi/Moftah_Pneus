import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, Mail, Phone, MapPin, Save, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import api from '../../services/api';
import { buildMapEmbedUrl } from '../../components/common/Footer';

export default function SettingsPage() {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    workingDays: 'Samedi - Jeudi',
    openingTime: '08:30',
    closingTime: '17:00',
    ownerEmail: 'contact@moftahpneus.dz',
    ownerPhone: '+213 550 12 34 56',
    locationAddress: "Zone d'Activité / Commerciale, Algérie",
    mapsUrl: 'https://maps.google.com/?q=Algérie',
    mapsEmbedUrl: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await api.get('/admin/settings');
        if (res.data?.data) {
          const data = res.data.data;
          setForm({
            workingDays: data.workingDays || 'Samedi - Jeudi',
            openingTime: data.openingTime || '08:30',
            closingTime: data.closingTime || '17:00',
            ownerEmail: data.ownerEmail || 'contact@moftahpneus.dz',
            ownerPhone: data.ownerPhone || '+213 550 12 34 56',
            locationAddress: data.locationAddress || '',
            mapsUrl: data.mapsUrl || '',
            mapsEmbedUrl: data.mapsEmbedUrl || '',
          });
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
        setErrorMsg(t('common.error'));
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      await api.patch('/admin/settings', form);
      setSuccessMsg(t('admin.settingsSaved'));
    } catch (err) {
      setErrorMsg(err.response?.data?.errors?.[0]?.message || err.response?.data?.message || t('admin.errSave'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-red mx-auto mb-3"></div>
        <p className="text-xs text-gray-500">{t('common.loading')}</p>
      </div>
    );
  }

  const previewEmbed = buildMapEmbedUrl(form);

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">{t('admin.settings')}</h1>
        <p className="text-xs text-gray-500 mt-0.5">{t('admin.settingsSubtitle')}</p>
      </div>

      {/* Feedback Alerts */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-3 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-brand-red flex items-center gap-3 text-sm font-semibold">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Card 1: Opening & Closing Hours */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <Clock className="w-5 h-5 text-brand-red" />
            <h2 className="font-bold text-base text-gray-900">{t('admin.hoursSectionTitle')}</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">
                {t('admin.workingDaysLabel')} *
              </label>
              <input
                type="text"
                required
                value={form.workingDays}
                onChange={(e) => setForm({ ...form, workingDays: e.target.value })}
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">
                {t('admin.openingTimeLabel')} *
              </label>
              <input
                type="time"
                required
                value={form.openingTime}
                onChange={(e) => setForm({ ...form, openingTime: e.target.value })}
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">
                {t('admin.closingTimeLabel')} *
              </label>
              <input
                type="time"
                required
                value={form.closingTime}
                onChange={(e) => setForm({ ...form, closingTime: e.target.value })}
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold"
              />
            </div>
          </div>
        </div>

        {/* Card 2: Owner Contact Info */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <Mail className="w-5 h-5 text-brand-red" />
            <h2 className="font-bold text-base text-gray-900">{t('admin.contactSectionTitle')}</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">
                {t('admin.ownerEmailLabel')} *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute start-3 top-3" />
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={form.ownerEmail}
                  onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl ps-9 pe-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">
                {t('admin.ownerPhoneLabel')} *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-gray-400 absolute start-3 top-3" />
                <input
                  type="tel"
                  required
                  dir="ltr"
                  value={form.ownerPhone}
                  onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl ps-9 pe-3.5 py-2.5 text-sm font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Location & Google Maps */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <MapPin className="w-5 h-5 text-brand-red" />
            <h2 className="font-bold text-base text-gray-900">{t('admin.locationSectionTitle')}</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">
                {t('admin.locationAddressLabel')} *
              </label>
              <input
                type="text"
                required
                value={form.locationAddress}
                onChange={(e) => setForm({ ...form, locationAddress: e.target.value })}
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">
                {t('admin.mapsUrlLabel')}
              </label>
              <input
                type="url"
                dir="ltr"
                value={form.mapsUrl}
                onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })}
                placeholder="https://www.google.com/maps/place/..."
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm font-mono"
              />
              <p className="text-[11px] text-gray-400 mt-1">{t('admin.mapsUrlHint')}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">
                {t('admin.mapsEmbedUrlLabel')}
              </label>
              <input
                type="url"
                dir="ltr"
                value={form.mapsEmbedUrl}
                onChange={(e) => setForm({ ...form, mapsEmbedUrl: e.target.value })}
                placeholder="https://www.google.com/maps/embed?pb=..."
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm font-mono"
              />
              <p className="text-[11px] text-gray-400 mt-1">{t('admin.mapsEmbedUrlHint')}</p>
            </div>

            {/* Live Map Preview */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-600">{t('admin.mapPreviewLabel')}</span>
                {form.mapsUrl && (
                  <a
                    href={form.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand-red hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{t('footer.openInMaps')}</span>
                  </a>
                )}
              </div>
              <div className="rounded-2xl overflow-hidden border border-gray-200 h-52 bg-gray-100">
                <iframe
                  title="Map Preview"
                  src={previewEmbed}
                  className="w-full h-full border-0"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-red hover:bg-brand-red-hover text-white text-sm font-bold shadow-sm hover:shadow-md transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? t('admin.saving') : t('admin.save')}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
