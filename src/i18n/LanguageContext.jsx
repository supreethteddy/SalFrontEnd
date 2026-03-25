import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { translations } from './translations';

const STORAGE_KEY = 'salud360-language';

function getNested(obj, path) {
  if (!obj || !path) return undefined;
  const parts = path.split('.');
  let cur = obj;
  for (const p of parts) {
    if (cur == null) return undefined;
    cur = cur[p];
  }
  return cur;
}

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'es' || stored === 'en') return stored;
    return 'es';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, language);
    document.documentElement.lang = language === 'es' ? 'es' : 'en';
  }, [language]);

  const setLanguage = useCallback((lang) => {
    if (lang === 'en' || lang === 'es') setLanguageState(lang);
  }, []);

  const t = useCallback(
    (key, vars) => {
      const dict = translations[language];
      let val = getNested(dict, key);
      if (val === undefined || val === null) val = getNested(translations.en, key);
      if (val === undefined || val === null) return key;
      let str = String(val);
      if (vars && typeof vars === 'object') {
        Object.entries(vars).forEach(([k, v]) => {
          const rep = String(v);
          str = str.split(`{${k}}`).join(rep);
        });
      }
      return str;
    },
    [language]
  );

  const routeTitle = useCallback(
    (pathname) => {
      const dict = translations[language]?.routes;
      if (dict && dict[pathname]) return dict[pathname];
      const fb = translations.en?.routes?.[pathname];
      return fb || translations[language]?.routes?.fallback || 'Salud360';
    },
    [language]
  );

  const value = useMemo(
    () => ({ language, setLanguage, t, routeTitle }),
    [language, setLanguage, t, routeTitle]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
