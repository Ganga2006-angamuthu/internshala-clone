import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { TRANSLATIONS } from './data';

const resources = Object.keys(TRANSLATIONS).reduce((acc: any, lang) => {
  acc[lang] = {
    translation: TRANSLATIONS[lang as keyof typeof TRANSLATIONS]
  };
  return acc;
}, {});

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
