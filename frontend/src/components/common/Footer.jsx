import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Mail, ShieldCheck } from 'lucide-react';
import logoImg from '../../assets/logo.png';

export default function Footer() {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-brand-dark text-gray-300 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 items-start">
          {/* Col 1: Brand & Logo */}
          <div className="space-y-4">
            <img
              src={logoImg}
              alt="EURL Moftah Pneus"
              className="h-14 w-auto brightness-200 contrast-150"
            />
            <p className="text-xs text-gray-400 leading-relaxed">
              {t('brand.tagline')}
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t('footer.certifiedPlatform')}</span>
            </div>
          </div>

          {/* Col 2: Location & Address */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white border-b border-gray-800 pb-2">
              {t('footer.location')}
            </h4>
            <div className="flex items-start gap-3 text-xs text-gray-400">
              <MapPin className="w-4 h-4 text-brand-red flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-gray-200">{t('footer.locationValue')}</p>
                <p className="text-[11px] text-gray-500 mt-0.5">{t('footer.country')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-400 pt-1">
              <Clock className="w-4 h-4 text-brand-red flex-shrink-0" />
              <span>{t('footer.hours')}</span>
            </div>
          </div>

          {/* Col 3: Owner Phone & Contact */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white border-b border-gray-800 pb-2">
              {t('footer.contactTitle')}
            </h4>
            <div className="space-y-2">
              <p className="text-xs text-gray-400 font-medium">{t('footer.phone')} :</p>
              <a
                href="tel:+213550123456"
                className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-gray-800/80 hover:bg-gray-800 text-white font-mono font-bold text-sm border border-gray-700/60 transition-colors"
                dir="ltr"
              >
                <Phone className="w-4 h-4 text-brand-red animate-pulse" />
                <span>+213 (0) 550 12 34 56</span>
              </a>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400 pt-1">
              <Mail className="w-4 h-4 text-gray-500 flex-shrink-0" />
              <a href="mailto:contact@moftahpneus.dz" className="hover:text-white transition-colors">
                contact@moftahpneus.dz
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
