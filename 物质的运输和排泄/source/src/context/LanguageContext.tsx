import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'zh' | 'en';

export interface BiText {
  zh: string;
  en: string;
}

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (zh: string, en: string) => string;
  pick: <T>(obj: { zh: T; en: T }) => T;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>('zh');

  const toggleLang = () => {
    setLang((prev) => (prev === 'zh' ? 'en' : 'zh'));
  };

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en-MY';
    document.title =
      lang === 'zh'
        ? '物质的运输和排泄 · 互动教学平台'
        : 'Transport & Excretion · SPM Bilingual Science';
  }, [lang]);

  const t = (zh: string, en: string) => (lang === 'zh' ? zh : en);
  const pick = <T,>(obj: { zh: T; en: T }): T => (lang === 'zh' ? obj.zh : obj.en);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t, pick }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
};
