import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react';
import { en, type Dict, type Key } from './en';
import { read, write } from '../lib/storage';
import { itemLabel } from './taxonomy';

export type Lang = 'en' | 'ms' | 'zh' | 'ta';
export type { Key };
export const LANGUAGES: { id: Lang; label: string; tag: string }[] = [
  { id: 'ms', label: 'Bahasa Malaysia', tag: 'ms-MY' },
  { id: 'en', label: 'English', tag: 'en-MY' },
  { id: 'zh', label: '中文', tag: 'zh-CN' },
  { id: 'ta', label: 'தமிழ்', tag: 'ta-MY' },
];
const loaders: Record<Exclude<Lang, 'en'>, () => Promise<Dict>> = {
  ms: () => import('./ms').then((m) => m.ms),
  zh: () => import('./zh').then((m) => m.zh),
  ta: () => import('./ta').then((m) => m.ta),
};
type T = (key: Key, vars?: Record<string, string | number>) => string;
type Ctx = { lang: Lang; tag: string; t: T; label: (id: string) => string; setLang: (l: Lang) => void };
const I18n = createContext<Ctx | null>(null);

export const fill = (s: string, vars?: Record<string, string | number>) => (vars ? s.replace(/\{(\w+)\}/g, (m, k) => String(vars[k] ?? m)) : s);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [want, setWant] = useState<Lang>(() => {
    const saved = read<string>('lang', 'en');
    return LANGUAGES.some((l) => l.id === saved) ? (saved as Lang) : 'en';
  });
  const [state, setState] = useState<{ lang: Lang; dict: Dict }>({ lang: 'en', dict: en });
  useEffect(() => {
    let live = true;
    if (want === 'en') setState({ lang: 'en', dict: en });
    else loaders[want]().then((dict) => live && setState({ lang: want, dict }), () => live && setWant('en'));
    return () => {
      live = false;
    };
  }, [want]);
  const tag = LANGUAGES.find((l) => l.id === state.lang)!.tag;
  useEffect(() => {
    document.documentElement.lang = tag;
  }, [tag]);
  const value = useMemo<Ctx>(
    () => ({
      lang: state.lang,
      tag,
      t: (key, vars) => fill(state.dict[key], vars),
      label: (id) => itemLabel(id, state.lang),
      setLang: (l) => {
        write('lang', l);
        setWant(l);
      },
    }),
    [state, tag],
  );
  return <I18n value={value}>{children}</I18n>;
}
export function useI18n() {
  const ctx = use(I18n);
  if (!ctx) throw new Error('I18nProvider is missing');
  return ctx;
}
