import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Disc3,
  FileCheck2,
  ShieldCheck,
  PhoneForwarded,
  ArrowRight,
  ArrowLeft,
  CalendarCheck,
  AlertTriangle,
} from 'lucide-react';
import api from '../../services/api';
import logoImg from '../../assets/logo.png';

export default function HomePage() {
  const { t, i18n } = useTranslation();
  const [periodStatus, setPeriodStatus] = useState(null);
  const [featuredTyres, setFeaturedTyres] = useState([]);
  const [loading, setLoading] = useState(true);

  const isRtl = i18n.language === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  useEffect(() => {
    async function loadData() {
      try {
        const [pRes, tRes] = await Promise.all([
          api.get('/periods/current').catch(() => ({ data: { data: { isActive: false } } })),
          api.get('/tyres').catch(() => ({ data: { data: [] } })),
        ]);
        setPeriodStatus(pRes.data?.data || { isActive: false });
        setFeaturedTyres((tRes.data?.data || []).slice(0, 3));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-gray-900 to-brand-dark text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center space-y-8 relative z-10">
          {/* Active Period Pill */}
          {periodStatus?.isActive ? (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold backdrop-blur-xs">
              <CalendarCheck className="w-4 h-4 text-emerald-400" />
              <span>{periodStatus.name} • Inscriptions Ouvertes</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold backdrop-blur-xs">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>{t('common.periodClosedNotice')}</span>
            </div>
          )}

          <div className="space-y-4">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              {t('home.heroTitle')}
            </h1>
            <p className="max-w-2xl mx-auto text-base sm:text-lg text-gray-300 font-normal">
              {t('home.heroSubtitle')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/catalogue"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-brand-red hover:bg-brand-red-hover text-white font-bold text-base shadow-lg hover:shadow-red-600/30 transition-all"
            >
              <span>{t('home.ctaRegister')}</span>
              <ArrowIcon className="w-5 h-5" />
            </Link>
            <Link
              to="/catalogue"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-base border border-white/20 backdrop-blur-xs transition-all"
            >
              {t('home.ctaBrowse')}
            </Link>
          </div>
        </div>

        {/* Background decorative tyre glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            {t('home.howItWorksTitle')}
          </h2>
          <p className="text-sm sm:text-base text-gray-600 max-w-xl mx-auto">
            {t('home.howItWorksSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Disc3,
              title: t('home.step1Title'),
              desc: t('home.step1Desc'),
              step: '01',
            },
            {
              icon: FileCheck2,
              title: t('home.step2Title'),
              desc: t('home.step2Desc'),
              step: '02',
            },
            {
              icon: ShieldCheck,
              title: t('home.step3Title'),
              desc: t('home.step3Desc'),
              step: '03',
            },
            {
              icon: PhoneForwarded,
              title: t('home.step4Title'),
              desc: t('home.step4Desc'),
              step: '04',
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden group"
              >
                <div className="text-4xl font-black text-gray-100 group-hover:text-red-50 transition-colors absolute top-3 end-4">
                  {item.step}
                </div>
                <div className="w-12 h-12 rounded-xl bg-red-50 text-brand-red flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Available Tyres Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-200 shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900">
                {t('catalogue.title')}
              </h2>
              <p className="text-sm text-gray-500">{t('catalogue.subtitle')}</p>
            </div>
            <Link
              to="/catalogue"
              className="inline-flex items-center gap-2 text-sm font-bold text-brand-red hover:text-brand-red-hover"
            >
              <span>{t('home.ctaBrowse')}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>

          {featuredTyres.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredTyres.map((tyre) => (
                <div
                  key={tyre._id}
                  className="bg-gray-50 rounded-2xl p-5 border border-gray-200 flex flex-col justify-between hover:border-gray-300 transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-black tracking-wider uppercase text-gray-500 bg-gray-200/80 px-2.5 py-1 rounded-md">
                        {tyre.brand}
                      </span>
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        {t('catalogue.availableBadge')}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-gray-900">{tyre.model}</h4>
                      <p className="text-sm font-mono font-extrabold text-brand-red">
                        {tyre.dimensions}
                      </p>
                    </div>
                    <p className="text-xs text-gray-400 font-mono">Réf: {tyre.reference}</p>
                  </div>
                  <Link
                    to={`/register?tyreId=${tyre._id}`}
                    className="mt-5 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-brand-dark hover:bg-gray-800 text-white text-xs font-bold transition-all"
                  >
                    <span>{t('catalogue.btnRegister')}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500 text-sm">
              {t('catalogue.emptyState')}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
