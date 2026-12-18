import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import tr from '../../data/ui/tr.json';
import en from '../../data/ui/en.json';

export type Lang = 'tr' | 'en';
const dictionaries: Record<Lang, Record<string, string>> = { tr, en };

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('tr');
  const value = useMemo<I18nValue>(
    () => ({ lang, setLang, t: (key) => dictionaries[lang][key] ?? key }),
    [lang],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n, I18nProvider dışında kullanıldı');
  return value;
}
