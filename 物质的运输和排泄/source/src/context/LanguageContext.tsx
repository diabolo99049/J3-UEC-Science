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
  translationFinger: boolean;
  setTranslationFinger: (enabled: boolean) => void;
  toggleTranslationFinger: () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>('zh');
  const [translationFinger, setTranslationFinger] = useState<boolean>(false);

  const setLang = (next: Language) => {
    setLangState(next);
    if (next === 'zh') {
      setTranslationFinger(false);
    }
  };

  const toggleLang = () => {
    setLang(lang === 'zh' ? 'en' : 'zh');
  };

  const toggleTranslationFinger = () => {
    setTranslationFinger((prev) => !prev);
  };

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en-MY';
    document.title =
      lang === 'zh'
        ? '物质的运输和排泄 · 互动教学平台'
        : 'Transport & Excretion · SPM Bilingual Science';
  }, [lang]);

  useEffect(() => {
    if (lang === 'en' && translationFinger) {
      document.body.classList.add('translation-finger-active');
    } else {
      document.body.classList.remove('translation-finger-active');
    }
    return () => {
      document.body.classList.remove('translation-finger-active');
    };
  }, [lang, translationFinger]);

  const t = (zh: string, en: string) => (lang === 'zh' ? zh : en);
  const pick = <T,>(obj: { zh: T; en: T }): T => (lang === 'zh' ? obj.zh : obj.en);

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t,
        pick,
        translationFinger,
        setTranslationFinger,
        toggleTranslationFinger,
      }}
    >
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
