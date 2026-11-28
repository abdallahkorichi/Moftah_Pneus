import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSelector from './LanguageSelector';
import logoHeader from '../../assets/logos/logo-header.png';

export default function Navbar() {
  const { t } = useTranslation();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20 sm:h-24">
          {/* Brand Logo & Name */}
          <Link to="/" className="flex items-center gap-3 group py-1">
            <img
              src={logoHeader}
              alt="EURL Moftah Pneus"
              className="h-20 sm:h-24 w-auto object-contain transition-transform group-hover:scale-105"
            />
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            <Link
              to="/"
              className={`text-sm font-medium transition-colors ${
                isActive('/') ? 'text-brand-red font-bold' : 'text-gray-700 hover:text-brand-red'
              }`}
            >
              {t('nav.home')}
            </Link>
            <Link
              to="/catalogue"
              className={`text-sm font-medium transition-colors ${
                isActive('/catalogue') ? 'text-brand-red font-bold' : 'text-gray-700 hover:text-brand-red'
              }`}
            >
              {t('nav.catalogue')}
            </Link>
          </nav>

          {/* Right Action: Language Selector & Register Button */}
          <div className="flex items-center gap-4">
            <LanguageSelector />
            <Link
              to="/catalogue"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-bold rounded-lg text-white bg-brand-red hover:bg-brand-red-hover shadow-sm transition-all"
            >
              {t('nav.register')}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
