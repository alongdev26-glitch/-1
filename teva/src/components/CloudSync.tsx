import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef } from 'react';
import { useAuth } from '../lib/auth';
import { resolveCity } from '../lib/cities';
import { loadBackup, reportUsage, saveBackup } from '../lib/cloud';
import { firebaseEnabled } from '../lib/firebase';
import { usePrefs, type Prefs } from '../lib/prefs';
import { PLACE_KEY, useReading } from '../lib/reading';

const DEVICE_KEY = 'teva.device.v1';
const DED_KEY = 'teva.dedication.v1';

async function deviceId(): Promise<string> {
  const id = await AsyncStorage.getItem(DEVICE_KEY).catch(() => null);
  if (id) return id;
  const fresh = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
  await AsyncStorage.setItem(DEVICE_KEY, fresh).catch(() => {});
  return fresh;
}

/** The exact GPS fix stays on the device; everything else in the settings is backed up. */
const backedUp = (p: Prefs) => {
  const { gps: _gps, ...rest } = p;
  return { ...rest, city: p.city === 'gps' ? 'Jerusalem' : p.city };
};

/**
 * Talks to the server in the background: counts usage anonymously, and for someone signed in with Google
 * backs up their settings, dedication and reading place, and brings them back on a new device.
 */
export function CloudSync() {
  const { prefs, ready, mergePrefs } = usePrefs();
  const r = useReading();
  const { user } = useAuth();
  const il = resolveCity(prefs).il;
  const restoredFor = useRef<string | null>(null);

  useEffect(() => {
    if (!firebaseEnabled || !ready || !prefs.onboarded) return;
    reportUsage({ tradition: prefs.tradition, nusach: prefs.nusach, il });
  }, [ready, prefs.onboarded, prefs.tradition, prefs.nusach, il]);

  // On sign-in: a backup made on another device is brought here.
  useEffect(() => {
    const uid = user?.uid;
    if (!firebaseEnabled || !uid || restoredFor.current === uid) return;
    restoredFor.current = uid;
    (async () => {
      const [b, me] = await Promise.all([loadBackup(uid), deviceId()]);
      if (!b || b.device === me) return;
      mergePrefs(b.prefs as Partial<Prefs>);
      if (b.place) r.restorePlace(b.place as Parameters<typeof r.restorePlace>[0]);
      if (b.dedication) await AsyncStorage.setItem(DED_KEY, JSON.stringify(b.dedication)).catch(() => {});
    })();
    // Once per signed-in account.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  // Back up a few seconds after anything changes.
  const placeKey = `${r.book}|${r.parasha}|${r.moed}|${r.portion?.key ?? ''}`;
  useEffect(() => {
    const uid = user?.uid;
    if (!firebaseEnabled || !uid || !ready) return;
    const t = setTimeout(async () => {
      const [ded, place, device] = await Promise.all([
        AsyncStorage.getItem(DED_KEY).catch(() => null),
        AsyncStorage.getItem(PLACE_KEY).catch(() => null),
        deviceId(),
      ]);
      saveBackup(uid, {
        prefs: backedUp(prefs),
        dedication: ded ? JSON.parse(ded) : null,
        place: place ? JSON.parse(place) : null,
        device,
      });
    }, 4000);
    return () => clearTimeout(t);
  }, [user?.uid, ready, prefs, placeKey]);

  return null;
}
