import * as Location from 'expo-location';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { gpsLabel, inIsrael } from './cities';
import { usePrefs } from './prefs';

export type LocationState =
  | { kind: 'loading' }
  | { kind: 'denied' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; lat: number; lon: number; accuracy: number | null };

type Ctx = { location: LocationState; granted: boolean; retry: () => void };

const LocationContext = createContext<Ctx | null>(null);

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

/**
 * Asks for location permission as soon as the app opens, so the compass is ready when the user
 * gets there. Some browsers and embedded views never answer the prompt, hence the time limits.
 */
export function LocationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<LocationState>({ kind: 'loading' });
  const [granted, setGranted] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    let sub: Location.LocationSubscription | undefined;
    let stopTimer: ReturnType<typeof setTimeout> | undefined;
    (async () => {
      const perm = await withTimeout(Location.requestForegroundPermissionsAsync(), 8000).catch(() => null);
      if (!alive) return;
      if (perm?.status !== 'granted') {
        setLocation({ kind: 'denied' });
        return;
      }
      setGranted(true);
      // Ask for the most precise fix (GPS), then keep refining for a while: the first fix is often
      // a rough network position.
      let best: number | null = null;
      const accept = (pos: Location.LocationObject) => {
        const acc = pos.coords.accuracy ?? null;
        if (!alive || (best !== null && acc !== null && acc > best)) return;
        best = acc;
        setLocation({ kind: 'ready', lat: pos.coords.latitude, lon: pos.coords.longitude, accuracy: acc });
      };
      try {
        accept(await withTimeout(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest }), 20000));
      } catch {
        if (alive) setLocation({ kind: 'error', message: 'לא הצלחנו לקבל מיקום. ודאו שה-GPS פעיל ושהרשאת "מיקום מדויק" מופעלת.' });
      }
      if (!alive) return;
      sub = await Location.watchPositionAsync({ accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 5 }, accept).catch(() => undefined);
      stopTimer = setTimeout(() => sub?.remove(), 120000);
    })();
    return () => {
      alive = false;
      sub?.remove();
      if (stopTimer) clearTimeout(stopTimer);
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setLocation({ kind: 'loading' });
    setAttempt((a) => a + 1);
  }, []);

  // Take a fresh fix whenever the app comes back to the foreground (at most every 5 minutes),
  // so a user who travelled isn't left on yesterday's place.
  const lastStart = useRef(0);
  useEffect(() => {
    lastStart.current = Date.now();
    const sub = AppState.addEventListener('change', (st) => {
      if (st !== 'active' || Date.now() - lastStart.current < 5 * 60_000) return;
      lastStart.current = Date.now();
      setAttempt((a) => a + 1);
    });
    return () => sub.remove();
  }, []);

  // When the app runs on "my location", keep the saved place (zmanim, calendar, Shabbat times) in
  // step with the live GPS fix: update it once the user has moved more than about a kilometre.
  const { prefs, setPref } = usePrefs();
  useEffect(() => {
    if (location.kind !== 'ready' || prefs.city !== 'gps') return;
    const g = prefs.gps;
    const moved = !g || Math.hypot((location.lat - g.lat) * 111, (location.lon - g.lon) * 111 * Math.cos((g.lat * Math.PI) / 180)) > 1;
    if (moved) setPref('gps', { lat: location.lat, lon: location.lon, il: inIsrael(location.lat, location.lon), label: gpsLabel(location.lat, location.lon) });
  }, [location, prefs.city, prefs.gps, setPref]);

  const value = useMemo(() => ({ location, granted, retry }), [location, granted, retry]);
  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useLocation() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocation must be used inside LocationProvider');
  return ctx;
}
