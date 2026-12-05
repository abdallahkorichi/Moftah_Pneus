import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  CheckCircle2,
  AlertTriangle,
  Disc3,
  Car,
  Phone,
  User,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
} from 'lucide-react';
import api from '../../services/api';

export default function RegisterPage() {
  const { t, i18n } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const tyreIdParam = searchParams.get('tyreId') || '';

  const [selectedTyre, setSelectedTyre] = useState(null);
  const [availableTyres, setAvailableTyres] = useState([]);
  const [loadingTyre, setLoadingTyre] = useState(true);

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [quantity, setQuantity] = useState(1);

  // 3-Part Algerian Matricule Inputs
  const [part1, setPart1] = useState(''); // Registration sequential number (up to 6 digits)
  const [part2, setPart2] = useState(''); // Category & Year (3 digits, e.g. 116)
  const [part3, setPart3] = useState(''); // Wilaya code (2 digits, e.g. 16)

  // Input refs for auto-focus navigation
  const part1Ref = useRef(null);
  const part2Ref = useRef(null);
  const part3Ref = useRef(null);

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [errorCode, setErrorCode] = useState('');
  const [success, setSuccess] = useState(false);
  const [submittedMatricule, setSubmittedMatricule] = useState('');

  const isRtl = i18n.language === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  useEffect(() => {
    async function loadTyres() {
      try {
        const res = await api.get('/tyres');
        const list = res.data?.data || [];
        setAvailableTyres(list);

        if (tyreIdParam) {
          const match = list.find((t) => t._id === tyreIdParam);
          if (match) setSelectedTyre(match);
        } else if (list.length > 0) {
          setSelectedTyre(list[0]);
        }
      } catch (err) {
        console.error('Failed to load tyres:', err);
      } finally {
        setLoadingTyre(false);
      }
    }
    loadTyres();
  }, [tyreIdParam]);

  // Handle auto-focus and input sanitization for Part 1 (Serial: 1-6 digits)
  const handlePart1Change = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    setPart1(val);
    if (val.length === 6 && part2Ref.current) {
      part2Ref.current.focus();
    }
  };

  // Handle auto-focus for Part 2 (Year/Type: 3 digits, e.g. 116)
  const handlePart2Change = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 3);
    setPart2(val);
    if (val.length === 3 && part3Ref.current) {
      part3Ref.current.focus();
    }
  };

  // Handle Part 3 (Wilaya: 2 digits, e.g. 16)
  const handlePart3Change = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 2);
    setPart3(val);
  };

  // Handle backspace navigation between parts
  const handlePart2KeyDown = (e) => {
    if (e.key === 'Backspace' && !part2 && part1Ref.current) {
      part1Ref.current.focus();
    }
  };

  const handlePart3KeyDown = (e) => {
    if (e.key === 'Backspace' && !part3 && part2Ref.current) {
      part2Ref.current.focus();
    }
  };

  const combinedMatriculeValue = `${part1.trim()}-${part2.trim()}-${part3.trim()}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setErrorCode('');

    if (!selectedTyre?._id) {
      setErrorMsg(t('register.noTyreSelected'));
      return;
    }

    if (!part1.trim() || !part2.trim() || !part3.trim()) {
      setErrorMsg(t('register.matriculeIncomplete'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/registrations', {
        fullName,
        vehicleRegistration: combinedMatriculeValue,
        phoneNumber,
        tyreId: selectedTyre._id,
        quantity,
      });

      if (res.data?.success) {
        setSubmittedMatricule(combinedMatriculeValue);
        setSuccess(true);
      }
    } catch (err) {
      const code = err.response?.data?.code || '';
      setErrorCode(code);

      if (code === 'DUPLICATE_REGISTRATION') {
        setErrorMsg(t('register.duplicateMessage'));
      } else if (code === 'NO_ACTIVE_PERIOD') {
        setErrorMsg(t('catalogue.noActivePeriodBanner'));
      } else if (code === 'ONLY_ONE_REMAINING') {
        setErrorMsg(t('register.onlyOneRemaining'));
        setSelectedTyre((prev) => (prev ? { ...prev, onlyOneLeft: true } : prev));
      } else if (code === 'TYRE_UNAVAILABLE') {
        setErrorMsg(t('register.tyreUnavailable'));
      } else if (code === 'RATE_LIMIT_EXCEEDED') {
        setErrorMsg(t('register.errRateLimit'));
      } else if (err.response?.data?.errors?.[0]) {
        const firstErr = err.response.data.errors[0];
        if (firstErr.field === 'phoneNumber') setErrorMsg(t('register.errInvalidPhone'));
        else if (firstErr.field === 'vehicleRegistration') setErrorMsg(t('register.errInvalidMatricule'));
        else if (firstErr.field === 'fullName') setErrorMsg(t('register.errInvalidFullName'));
        else setErrorMsg(firstErr.message || t('common.error'));
      } else {
        setErrorMsg(t('common.error'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Success view
  if (success) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-emerald-100 shadow-xl text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border-4 border-emerald-100">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-gray-900">
              {t('register.successTitle')}
            </h2>
            <p className="text-base text-gray-600 leading-relaxed font-medium">
              {t('register.successMessage')}
            </p>
          </div>

          <div className="bg-gray-50 rounded-2xl p-4 text-xs text-gray-500 border border-gray-200 text-start space-y-1">
            <p><span className="font-bold text-gray-700">{t('register.vehicleLabel')}</span> <span className="font-mono font-bold text-gray-900">{submittedMatricule}</span></p>
            <p><span className="font-bold text-gray-700">{t('register.tyreLabel')}</span> {selectedTyre?.brand} {selectedTyre?.model} ({selectedTyre?.dimensions})</p>
            <p><span className="font-bold text-gray-700">{t('register.qtyResultLabel')}</span> <span className="font-bold text-gray-900">{quantity}</span></p>
          </div>

          <Link
            to="/"
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-brand-dark hover:bg-gray-800 text-white font-bold text-sm transition-all"
          >
            <span>{t('register.backHome')}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Title */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
          {t('register.title')}
        </h1>
        <p className="text-sm text-gray-600 max-w-lg mx-auto">
          {t('register.subtitle')}
        </p>
      </div>

      {/* Selected Tyre Banner */}
      {selectedTyre ? (
        <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-50 text-brand-red flex items-center justify-center flex-shrink-0">
              <Disc3 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
                  {selectedTyre.brand}
                </span>
                <span className="text-xs font-bold text-brand-red">
                  {selectedTyre.dimensions}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-gray-900 mt-0.5">
                {selectedTyre.model}
              </h3>
            </div>
          </div>
          <Link
            to="/catalogue"
            className="text-xs font-bold text-blue-600 hover:text-blue-800 underline flex-shrink-0"
          >
            {t('register.changeTyre')}
          </Link>
        </div>
      ) : (
        <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200 text-amber-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <span className="text-sm font-semibold">{t('register.noTyreSelected')}</span>
          </div>
          <Link
            to="/catalogue"
            className="px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700 transition-colors"
          >
            {t('register.goToCatalogue')}
          </Link>
        </div>
      )}

      {/* Error Alert */}
      {errorMsg && (
        <div className={`p-4 rounded-2xl flex items-start gap-3 border ${
          errorCode === 'DUPLICATE_REGISTRATION'
            ? 'bg-red-50 border-red-200 text-red-900'
            : 'bg-amber-50 border-amber-200 text-amber-900'
        }`}>
          <AlertTriangle className="w-5 h-5 text-brand-red flex-shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <p className="font-bold">
              {errorCode === 'DUPLICATE_REGISTRATION'
                ? t('register.duplicateTitle')
                : t('common.warning')}
            </p>
            <p>{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Registration Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-200 shadow-sm space-y-6">
        {/* Full Name */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
            <User className="w-4 h-4 text-gray-400" />
            <span>{t('register.fullName')}</span>
            <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={t('register.fullNamePlaceholder')}
            className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 font-medium focus:ring-2 focus:ring-brand-red focus:border-brand-red outline-hidden transition-all"
          />
        </div>

        {/* 3 Separate Inputs for Algerian Vehicle Registration Number (Matricule) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
              <Car className="w-4 h-4 text-gray-400" />
              <span>{t('register.matricule')}</span>
              <span className="text-red-500">*</span>
            </label>
            <span className="text-[11px] text-gray-400 font-medium">{t('register.matriculeFormatBadge')}</span>
          </div>

          {/* 3-Box Container styled like an Algerian license plate */}
          <div className="bg-gray-50 border border-gray-300 rounded-2xl p-4 space-y-3">
            <div className="grid grid-cols-12 gap-2 sm:gap-3 items-center" dir="ltr">
              {/* Part 1: Registration sequential number (up to 6 digits) */}
              <div className="col-span-5 sm:col-span-6 space-y-1">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center">
                  {t('register.matriculePart1')}
                </label>
                <input
                  ref={part1Ref}
                  type="text"
                  inputMode="numeric"
                  required
                  placeholder={t('register.matriculePart1Placeholder')}
                  value={part1}
                  onChange={handlePart1Change}
                  className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2.5 text-center text-sm sm:text-base font-mono font-black text-gray-900 tracking-widest focus:ring-2 focus:ring-brand-red focus:border-brand-red outline-hidden shadow-xs"
                />
              </div>

              {/* Separator dash */}
              <div className="col-span-1 text-center font-bold text-gray-400 text-lg sm:text-xl">
                -
              </div>

              {/* Part 2: Year & Type (3 digits) */}
              <div className="col-span-3 space-y-1">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center">
                  {t('register.matriculePart2')}
                </label>
                <input
                  ref={part2Ref}
                  type="text"
                  inputMode="numeric"
                  required
                  placeholder={t('register.matriculePart2Placeholder')}
                  value={part2}
                  onChange={handlePart2Change}
                  onKeyDown={handlePart2KeyDown}
                  className="w-full bg-white border border-gray-300 rounded-xl px-2 py-2.5 text-center text-sm sm:text-base font-mono font-black text-gray-900 tracking-widest focus:ring-2 focus:ring-brand-red focus:border-brand-red outline-hidden shadow-xs"
                />
              </div>

              {/* Separator dash */}
              <div className="col-span-1 text-center font-bold text-gray-400 text-lg sm:text-xl">
                -
              </div>

              {/* Part 3: Wilaya code (2 digits) */}
              <div className="col-span-2 space-y-1">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center">
                  {t('register.matriculePart3')}
                </label>
                <input
                  ref={part3Ref}
                  type="text"
                  inputMode="numeric"
                  required
                  placeholder={t('register.matriculePart3Placeholder')}
                  value={part3}
                  onChange={handlePart3Change}
                  onKeyDown={handlePart3KeyDown}
                  className="w-full bg-white border border-gray-300 rounded-xl px-2 py-2.5 text-center text-sm sm:text-base font-mono font-black text-brand-red tracking-widest focus:ring-2 focus:ring-brand-red focus:border-brand-red outline-hidden shadow-xs"
                />
              </div>
            </div>

            {/* License plate visual live preview badge */}
            <div className="pt-2 border-t border-gray-200/80 flex items-center justify-between text-xs">
              <span className="text-[11px] text-gray-500">{t('register.matriculePlatePreview')} :</span>
              <div
                className="px-4 py-1.5 rounded-lg bg-zinc-900 text-yellow-400 font-mono font-black text-sm tracking-widest border border-zinc-700 shadow-inner inline-flex items-center gap-2"
                dir="ltr"
              >
                <span>{part1 || '•••••'}</span>
                <span className="text-zinc-600">-</span>
                <span>{part2 || '•••'}</span>
                <span className="text-zinc-600">-</span>
                <span className="text-white">{part3 || '••'}</span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-gray-500">{t('register.matriculeHelp')}</p>
        </div>

        {/* Quantity Selection (1 or 2 only) */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
            <Disc3 className="w-4 h-4 text-gray-400" />
            <span>{t('register.quantityLabel')}</span>
            <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 1, label: t('register.qtyOne') },
              { value: 2, label: t('register.qtyTwo') },
            ].map((opt) => {
              const active = quantity === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setQuantity(opt.value);
                    if (errorCode === 'ONLY_ONE_REMAINING') {
                      setErrorMsg('');
                      setErrorCode('');
                    }
                  }}
                  className={`py-3 px-4 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-brand-red text-white border-brand-red shadow-sm'
                      : 'bg-gray-50 text-gray-800 border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {selectedTyre?.onlyOneLeft && quantity === 2 && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center gap-2 text-xs font-semibold">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>{t('register.onlyOneRemaining')}</span>
            </div>
          )}
        </div>

        {/* Phone Number */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
            <Phone className="w-4 h-4 text-gray-400" />
            <span>{t('register.phone')}</span>
            <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            required
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder={t('register.phonePlaceholder')}
            className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 font-medium focus:ring-2 focus:ring-brand-red focus:border-brand-red outline-hidden transition-all"
          />
          <p className="text-[11px] text-gray-400">{t('register.phoneFormatHelp')}</p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting || !selectedTyre || (selectedTyre?.onlyOneLeft && quantity === 2)}
          className="w-full py-4 px-6 rounded-xl bg-brand-red hover:bg-brand-red-hover disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold text-base shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {submitting ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>{t('register.submitting')}</span>
            </>
          ) : (
            <>
              <span>{t('register.submitBtn')}</span>
              <ArrowIcon className="w-5 h-5" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
