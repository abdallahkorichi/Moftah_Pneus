import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Mail, ShieldCheck, ExternalLink } from 'lucide-react';
import api from '../../services/api';
import logoFooter from '../../assets/logos/logo-footer.png';

/**
 * Resolves a safe Google Maps embed URL from settings.
 * Priority: explicit mapsEmbedUrl > @lat,lng extracted from mapsUrl > address query.
 */
export function buildMapEmbedUrl({ mapsEmbedUrl, mapsUrl, locationAddress }) {
  if (mapsEmbedUrl && mapsEmbedUrl.trim()) {
    return mapsEmbedUrl.trim();
  }
  const coordMatch = mapsUrl?.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (coordMatch) {
    return `https://maps.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}&z=15&output=embed`;
  }
  const query = locationAddress?.trim() || 'Algérie';
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=14&output=embed`;
}

export default function Footer() {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  const [settings, setSettings] = useState({
    locationAddress: t('footer.locationValue'),
    mapsUrl: 'https://maps.google.com/?q=Algérie',
    mapsEmbedUrl: '',
    workingDays: '',
    openingTime: '08:30',
    closingTime: '17:00',
    ownerPhone: '+213 550 12 34 56',
    ownerEmail: 'contact@moftahpneus.dz',
  });

  useEffect(() => {
    let mounted = true;
    api
      .get('/settings')
      .then((res) => {
        if (mounted && res.data?.data) {
          setSettings((prev) => ({ ...prev, ...res.data.data }));
        }
      })
      .catch(() => {
        // Silently keep fallback defaults if API unavailable
      });
    return () => {
      mounted = false;
    };
  }, []);

  const sanitizedTel = (settings.ownerPhone || '').replace(/[\s()-]/g, '');
  const hoursDisplay = settings.workingDays
    ? `${settings.workingDays} : ${settings.openingTime} - ${settings.closingTime}`
    : `${settings.openingTime} - ${settings.closingTime}`;

  const embedSrc = buildMapEmbedUrl(settings);

  return (
    <footer className="bg-brand-dark text-gray-300 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 items-start">
          {/* Col 1: Brand & Logo */}
          <div className="space-y-4">
            <img
              src={logoFooter}
              alt="EURL Moftah Pneus"
              className="h-16 sm:h-20 w-auto object-contain"
            />
            <p className="text-xs text-gray-400 leading-relaxed">
              {t('brand.tagline')}
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t('footer.certifiedPlatform')}</span>
            </div>
          </div>

          {/* Col 2: Location, Real Google Map & Working Hours */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white border-b border-gray-800 pb-2">
              {t('footer.location')}
            </h4>
            <div className="flex items-start gap-3 text-xs text-gray-400">
              <MapPin className="w-4 h-4 text-brand-red flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-gray-200">
                  {settings.locationAddress || t('footer.locationValue')}
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">{t('footer.country')}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-gray-400 pt-1">
              <Clock className="w-4 h-4 text-brand-red flex-shrink-0" />
              <span>{hoursDisplay}</span>
            </div>

            {/* Embedded Live Google Map + Direct Open Button */}
            <div className="pt-2 space-y-2">
              <div className="rounded-xl overflow-hidden border border-gray-700/70 bg-gray-900 h-28">
                <iframe
                  title="EURL Moftah Pneus Location"
                  src={embedSrc}
                  className="w-full h-full border-0 grayscale-[20%] contrast-110"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              {settings.mapsUrl && (
                <a
                  href={settings.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-red-400 hover:text-red-300 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{t('footer.openInMaps')}</span>
                </a>
              )}
            </div>
          </div>

          {/* Col 3: Owner Phone & Email */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white border-b border-gray-800 pb-2">
              {t('footer.contactTitle')}
            </h4>
            <div className="space-y-2">
              <p className="text-xs text-gray-400 font-medium">{t('footer.phone')} :</p>
              <a
                href={`tel:${sanitizedTel}`}
                className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-gray-800/80 hover:bg-gray-800 text-white font-mono font-bold text-sm border border-gray-700/60 transition-colors"
                dir="ltr"
              >
                <Phone className="w-4 h-4 text-brand-red animate-pulse" />
                <span>{settings.ownerPhone}</span>
              </a>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400 pt-1">
              <Mail className="w-4 h-4 text-gray-500 flex-shrink-0" />
              <a
                href={`mailto:${settings.ownerEmail}`}
                className="hover:text-white transition-colors break-all"
              >
                {settings.ownerEmail}
              </a>
            </div>
          </div>

          {/* Col 4: Quick links & Navigation */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white border-b border-gray-800 pb-2">
              {t('footer.navigationTitle')}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="text-gray-400 hover:text-white transition-colors">
                  {t('nav.home')}
                </Link>
              </li>
              <li>
                <Link to="/catalogue" className="text-gray-400 hover:text-white transition-colors">
                  {t('nav.catalogue')}
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="text-gray-500 hover:text-gray-300 transition-colors">
                  {t('nav.admin')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright line */}
        <div className="mt-12 pt-6 border-t border-gray-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p>© {currentYear} EURL MOFTAH PNEUS. {t('common.footerRights')}</p>
          <p>{t('footer.bottomTagline')}</p>
        </div>
      </div>
    </footer>
  );
}
