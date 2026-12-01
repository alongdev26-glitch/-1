import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { dark, light, type Palette } from './theme';

export type Tradition = 'ashkenaz' | 'sefard' | 'teiman' | 'morocco';

export const TRADITIONS: { id: Tradition; label: string; nusach: string; community: string }[] = [
  { id: 'ashkenaz', label: 'אשכנז', nusach: 'אשכנז', community: 'אשכנזי' },
  { id: 'sefard', label: 'ספרד', nusach: 'ספרד', community: 'ספרדי' },
  { id: 'teiman', label: 'תימן', nusach: 'בלדי', community: 'תימני' },
  { id: 'morocco', label: 'מרוקו', nusach: 'עדות המזרח', community: 'מרוקאי' },
];

export type Prefs = {
  fontSize: number;
  nikud: boolean;
  taamim: boolean;
  darkMode: 'system' | 'light' | 'dark';
  city: string;
  tradition: Tradition;
};

const DEFAULTS: Prefs = {
  fontSize: 30,
  nikud: true,
  taamim: true,
  darkMode: 'system',
  city: 'Jerusalem',
  tradition: 'ashkenaz',
};

const KEY = 'teva.prefs.v1';

type Ctx = {
  prefs: Prefs;
  ready: boolean;
  setPref: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void;
  colors: Palette;
  isDark: boolean;
  toggleDark: () => void;
};

const PrefsContext = createContext<Ctx | null>(null);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS);
  const [ready, setReady] = useState(false);
  const scheme = useColorScheme();

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setPrefs({ ...DEFAULTS, ...JSON.parse(raw), nikud: true }); // nikud is always shown
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const setPref = useCallback(<K extends keyof Prefs>(key: K, value: Prefs[K]) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: value };
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const isDark = prefs.darkMode === 'dark' || (prefs.darkMode === 'system' && scheme === 'dark');
  const toggleDark = useCallback(() => setPref('darkMode', isDark ? 'light' : 'dark'), [isDark, setPref]);

  const value = useMemo(
    () => ({ prefs, ready, setPref, colors: isDark ? dark : light, isDark, toggleDark }),
    [prefs, ready, setPref, isDark, toggleDark],
  );
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside PrefsProvider');
  return ctx;
}

export const useColors = () => usePrefs().colors;
