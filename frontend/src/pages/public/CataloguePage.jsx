import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Filter, Search, ArrowRight, ArrowLeft, AlertCircle, Check } from 'lucide-react';
import api from '../../services/api';
import TyreVisualPreview from '../../components/catalogue/TyreVisualPreview';

export default function CataloguePage() {
  const { t, i18n } = useTranslation();
  const [searchParams] = useSearchParams();

  const [tyres, setTyres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [periodStatus, setPeriodStatus] = useState({ isActive: true });

  // Filter States
  const [selectedWidth, setSelectedWidth] = useState(searchParams.get('width') || '');
  const [selectedAspectRatio, setSelectedAspectRatio] = useState(searchParams.get('aspectRatio') || '');
  const [selectedRimDiameter, setSelectedRimDiameter] = useState(searchParams.get('rimDiameter') || '');
  const [selectedRimType, setSelectedRimType] = useState(searchParams.get('rimType') || '');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const isRtl = i18n.language === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  // Fetch tyres and period status
  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [tRes, pRes] = await Promise.all([
          api.get('/tyres', {
            params: {
              width: selectedWidth || undefined,
              aspectRatio: selectedAspectRatio || undefined,
              rimDiameter: selectedRimDiameter || undefined,
              rimType: selectedRimType || undefined,
              brand: selectedBrand || undefined,
              search: searchQuery || undefined,
            },
          }),
          api.get('/periods/current').catch(() => ({ data: { data: { isActive: false } } })),
        ]);
        setTyres(tRes.data?.data || []);
        setPeriodStatus(pRes.data?.data || { isActive: false });
      } catch (err) {
        console.error('Error fetching catalogue:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [selectedWidth, selectedAspectRatio, selectedRimDiameter, selectedRimType, selectedBrand, searchQuery]);

  // Unique filter options extracted dynamically
  const widthOptions = [135, 145, 155, 165, 175, 185, 195, 205, 215, 225, 235, 245, 255, 265];
  const aspectOptions = [45, 50, 55, 60, 65, 70, 75, 80, 85];
  const rimOptions = [13, 14, 15, 16, 17, 18, 19, 20];

  const clearFilters = () => {
    setSelectedWidth('');
    setSelectedAspectRatio('');
    setSelectedRimDiameter('');
    setSelectedRimType('');
    setSelectedBrand('');
    setSearchQuery('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Closed Period Alert if needed */}
      {!periodStatus.isActive && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-3 text-sm font-medium">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <span>{t('catalogue.noActivePeriodBanner')}</span>
        </div>
      )}

      {/* Main Grid: Left Visual Preview (PC only), Right Filters + List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Tyre Visual Preview Component (hidden on phones) */}
        <div className="hidden lg:block lg:col-span-4 sticky top-24">
          <TyreVisualPreview
            width={selectedWidth}
            aspectRatio={selectedAspectRatio}
            rimDiameter={selectedRimDiameter}
            rimType={selectedRimType}
          />
        </div>

        {/* Right Side: Filters Card + Tyre Items List */}
        <div className="lg:col-span-8 space-y-6">
          {/* Top Filter Card matching image */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
                <Filter className="w-4 h-4 text-brand-red" />
                <span>{t('catalogue.filterDimensions')}</span>
              </div>
              {(selectedWidth || selectedAspectRatio || selectedRimDiameter || selectedRimType || selectedBrand || searchQuery) && (
                <button
                  onClick={clearFilters}
                  className="text-xs font-semibold text-gray-500 hover:text-brand-red underline cursor-pointer"
                >
                  {t('catalogue.clearFilters')}
                </button>
              )}
            </div>

            {/* 3 Dimension Dropdowns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Width */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  {t('catalogue.width')}
                </label>
                <select
                  value={selectedWidth}
                  onChange={(e) => setSelectedWidth(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-800 focus:ring-2 focus:ring-brand-red focus:border-brand-red outline-hidden transition-all"
                >
                  <option value="">{t('catalogue.all')}</option>
                  {widthOptions.map((w) => (
                    <option key={w} value={w}>{w} mm</option>
                  ))}
                </select>
              </div>

              {/* Aspect Ratio */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  {t('catalogue.aspectRatio')}
                </label>
                <select
                  value={selectedAspectRatio}
                  onChange={(e) => setSelectedAspectRatio(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-800 focus:ring-2 focus:ring-brand-red focus:border-brand-red outline-hidden transition-all"
                >
                  <option value="">{t('catalogue.all')}</option>
                  {aspectOptions.map((a) => (
                    <option key={a} value={a}>{a} %</option>
                  ))}
                </select>
              </div>

              {/* Rim Diameter */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  {t('catalogue.rimDiameter')}
                </label>
                <select
                  value={selectedRimDiameter}
                  onChange={(e) => setSelectedRimDiameter(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-800 focus:ring-2 focus:ring-brand-red focus:border-brand-red outline-hidden transition-all"
                >
                  <option value="">{t('catalogue.all')}</option>
                  {rimOptions.map((r) => (
                    <option key={r} value={r}>R{r}</option>
                  ))}
                </select>
              </div>

              {/* Rim Type */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  {t('catalogue.rimType')}
                </label>
                <select
                  value={selectedRimType}
                  onChange={(e) => setSelectedRimType(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-800 focus:ring-2 focus:ring-brand-red focus:border-brand-red outline-hidden transition-all"
                >
                  <option value="">{t('catalogue.all')}</option>
                  <option value="R">{t('catalogue.rimTypeStandard')}</option>
                  <option value="C">{t('catalogue.rimTypeCommercial')}</option>
                </select>
              </div>
            </div>

            {/* Keyword Search Input */}
            <div className="relative pt-1">
              <Search className="w-4 h-4 text-gray-400 absolute start-3 top-4.5" />
              <input
                type="text"
                placeholder={t('catalogue.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-xl ps-9 pe-4 py-2.5 text-sm text-gray-800 focus:ring-2 focus:ring-brand-red focus:border-brand-red outline-hidden transition-all"
              />
            </div>
          </div>

          {/* Tyre Items Listing matching the uploaded UI */}
          <div className="space-y-3">
            {loading ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-gray-200">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-red mx-auto mb-3"></div>
                <p className="text-xs text-gray-500">{t('common.loading')}</p>
              </div>
            ) : tyres.length > 0 ? (
              tyres.map((tyre) => (
                <div
                  key={tyre._id}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/90 shadow-xs hover:border-brand-red/50 hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  {/* Left: Dimensions box & brand tag matching image */}
                  <div className="flex items-center gap-4">
                    {/* Dimension Badge box */}
                    <div className="bg-gray-100/90 border border-gray-200 rounded-xl px-3.5 py-2 text-center min-w-[90px]">
                      <span className="block text-base font-black text-gray-900 leading-tight">
                        {tyre.aspectRatio != null ? `${tyre.width}/${tyre.aspectRatio}` : tyre.width}
                      </span>
                      <span className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                        R{tyre.rimDiameter}{tyre.rimType === 'C' ? ' C' : ''}
                      </span>
                    </div>

                    {/* Brand & Model details */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-black uppercase text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md tracking-wider">
                          {tyre.brand}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-gray-900">
                        {tyre.model}
                      </h3>
                      {tyre.description && (
                        <p className="text-xs text-gray-500 line-clamp-1">
                          {tyre.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Registration Action Button */}
                  <div className="flex items-center gap-3 justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                    <Link
                      to={`/register?tyreId=${tyre._id}`}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs hover:shadow-md transition-all group"
                    >
                      <span>{t('catalogue.btnRegister')}</span>
                      <ArrowIcon className="w-4 h-4 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white rounded-2xl p-12 text-center border border-gray-200 space-y-3">
                <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
                  <Filter className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-gray-800">{t('catalogue.emptyState')}</h4>
                <button
                  onClick={clearFilters}
                  className="text-xs font-semibold text-brand-red hover:underline"
                >
                  {t('catalogue.clearFilters')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
