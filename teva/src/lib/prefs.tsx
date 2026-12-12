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

export const TRIBES = [
  { id: 'kohen', label: 'כהן' },
  { id: 'levi', label: 'לוי' },
  { id: 'israel', label: 'ישראל' },
] as const;

export const ROLES = ['בעל קורא', 'גבאי', 'חזן', 'רב', 'מתפלל', 'לומד', 'בר מצווה'];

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
  /** Kohen, Levi or Yisrael (matters for aliyot). */
  tribe: 'kohen' | 'levi' | 'israel' | null;
  /** What the user does in shul (בעל קורא, גבאי, חזן…). */
  role: string | null;
  /** The user's synagogue. */
  shul: string;
  /** Bar mitzvah parasha (a Hebcal parasha name). */
  barMitzvah: string | null;
  /** When the app was first opened (ms). */
  joinedAt: number | null;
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
  tribe: null,
  role: null,
  shul: '',
  barMitzvah: null,
  joinedAt: null,
  onboarded: false,
};

const KEY = 'teva.prefs.v1';

type Ctx = {
  prefs: Prefs;
  ready: boolean;
  setPref: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void;
  /** Take several settings at once (restoring a cloud backup). */
  mergePrefs: (p: Partial<Prefs>) => void;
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
        const saved = raw ? JSON.parse(raw) : {};
        const next = { ...DEFAULTS, ...saved, nikud: true }; // nikud is always shown
        if (!next.joinedAt) {
          next.joinedAt = Date.now();
          AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
        }
        setPrefs(next);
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

  const mergePrefs = useCallback((p: Partial<Prefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...p, nikud: true };
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const isDark = prefs.darkMode === 'dark' || (prefs.darkMode === 'system' && scheme === 'dark');
  const toggleDark = useCallback(() => setPref('darkMode', isDark ? 'light' : 'dark'), [isDark, setPref]);

  const value = useMemo(
    () => ({ prefs, ready, setPref, mergePrefs, colors: isDark ? dark : light, isDark, toggleDark }),
    [prefs, ready, setPref, mergePrefs, isDark, toggleDark],
  );
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside PrefsProvider');
  return ctx;
}

export const useColors = () => usePrefs().colors;
