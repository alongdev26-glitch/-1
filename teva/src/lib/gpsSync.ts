import * as Location from 'expo-location';
import { gpsLabel, inIsrael, type GpsPlace } from './cities';
import type { Prefs } from './prefs';

/**
 * Take a precise GPS fix and make it the app's place (zmanim, calendar, Kotel direction).
 * Throws when permission is refused or no fix arrives.
 */
export async function syncGps(setPref: <K extends keyof Prefs>(k: K, v: Prefs[K]) => void): Promise<GpsPlace> {
  const perm = await Location.requestForegroundPermissionsAsync();
  if (perm.status !== 'granted') throw new Error('denied');
  const pos = await Promise.race([
    Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest }),
    new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), 20000)),
  ]);
  const { latitude: lat, longitude: lon } = pos.coords;
  const place: GpsPlace = { lat, lon, il: inIsrael(lat, lon), label: gpsLabel(lat, lon) };
  setPref('gps', place);
  setPref('city', 'gps');
  return place;
}
