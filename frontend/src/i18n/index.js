import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import fr from './locales/fr.json';
import ar from './locales/ar.json';
import en from './locales/en.json';

const savedLang = localStorage.getItem('moftah_pneus_lang') || 'fr';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      fr: { translation: fr },
      ar: { translation: ar },
      en: { translation: en },
    },
    lng: savedLang,
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false,
    },
  });

// Apply document language, direction and page title
export function applyDirection(lang) {
  const isRtl = lang === 'ar';
  document.documentElement.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
  document.documentElement.setAttribute('lang', lang);
  document.title = i18n.t('common.pageTitle');
  localStorage.setItem('moftah_pneus_lang', lang);
}

// Initial apply
applyDirection(savedLang);

i18n.on('languageChanged', (lng) => {
  applyDirection(lng);
});

export default i18n;
