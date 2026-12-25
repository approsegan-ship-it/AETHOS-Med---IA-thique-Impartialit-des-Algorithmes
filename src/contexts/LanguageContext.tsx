import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  LANGUAGE_OPTIONS,
  LanguageCode,
  TRANSLATIONS,
  Translations
} from '../i18n/translations';

const STORAGE_KEY = 'aethos_med_lang_v1';
const VALID_CODES = new Set<LanguageCode>(LANGUAGE_OPTIONS.map((l) => l.code));

interface LanguageContextValue {
  lang: LanguageCode;
  setLang: (code: LanguageCode) => void;
  t: Translations;
  isRtl: boolean;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'fr',
  setLang: () => {},
  t: TRANSLATIONS.fr,
  isRtl: false
});

function readStoredLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
    if (saved && VALID_CODES.has(saved)) return saved;
  } catch {
    // Ignore storage errors
  }
  return 'fr';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<LanguageCode>(readStoredLanguage);

  const setLang = (code: LanguageCode) => {
    setLangState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    const isRtl = lang === 'ar';
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.title = TRANSLATIONS[lang].htmlTitle;
  }, [lang]);

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        t: TRANSLATIONS[lang],
        isRtl: lang === 'ar'
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  return useContext(LanguageContext);
}
