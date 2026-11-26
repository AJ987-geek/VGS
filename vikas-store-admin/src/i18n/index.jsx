import React, { createContext, useContext, useState } from 'react';
import en from './en';
import hi from './hi';
import pa from './pa';

const STORAGE_KEY = 'vsa_lang_v1';
const DICTIONARIES = { en, hi, pa };

export const LANGUAGES = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ' },
];

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return DICTIONARIES[saved] ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  const setLang = (code) => {
    if (!DICTIONARIES[code]) return;
    setLangState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* ignore */
    }
  };

  const t = (key, vars) => {
    let text = DICTIONARIES[lang]?.[key] ?? DICTIONARIES.en[key] ?? key;
    if (vars) {
      Object.entries(vars).forEach(([k, v]) => {
        text = text.replaceAll(`{${k}}`, String(v));
      });
    }
    return text;
  };

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
