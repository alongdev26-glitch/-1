import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import type { GpsPlace } from './cities';
import { dark, light, type Palette } from './theme';

export type Tradition = 'ashkenaz' | 'sefard' | 'teiman' | 'morocco';

export const TRADITIONS: { id: Tradition; label: string; nusach: string; community: string }[] = [
  { id: 'ashkenaz', label: 'אשכנז', nusach: 'אשכנז', community: 'אשכנזי' },
  { id: 'sefard', label: 'ספרד', nusach: 'ספרד', community: 'ספרדי' },
  { id: 'teiman', label: 'תימן', nusach: 'בלדי', community: 'תימני' },
  { id: 'morocco', label: 'מרוקו', nusach: 'עדות המזרח', community: 'מרוקאי' },
];

/** Prayer rites; ids match the traditions so the siddur can use them directly. */
export const NUSACHOT: { id: Tradition; label: string; hint: string }[] = [
  { id: 'ashkenaz', label: 'אשכנז', hint: 'נוסח אשכנז' },
  { id: 'sefard', label: 'ספרד', hint: 'נוסח ספרד (חסידי)' },
  { id: 'morocco', label: 'עדות המזרח', hint: 'נוסח ספרדי ועדות המזרח' },
  { id: 'teiman', label: 'בלדי', hint: 'נוסח תימני' },
];

export type Prefs = {
  fontSize: number;
  nikud: boolean;
  taamim: boolean;
  darkMode: 'system' | 'light' | 'dark';
  /** A city id from the list, or 'gps' to use the saved GPS fix. */
  city: string;
  gps: GpsPlace | null;
  tradition: Tradition;
  /** Prayer rite (may differ from the community). */
  nusach: Tradition;
  name: string;
  gender: 'm' | 'f' | null;
  /** The opening questionnaire was completed. */
  onboarded: boolean;
};

const DEFAULTS: Prefs = {
  fontSize: 30,
  nikud: true,
  taamim: true,
  darkMode: 'system',
  city: 'Jerusalem',
  gps: null,
  tradition: 'ashkenaz',
  nusach: 'ashkenaz',
  name: '',
  gender: null,
  onboarded: false,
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
