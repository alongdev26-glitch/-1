import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { BottomSheet } from '../../components/BottomSheet';
import { CompassDial } from '../../components/CompassDial';
import { RouteView } from '../../components/RouteView';
import { Button, Chip, H1, Icon, Muted, T } from '../../components/ui';
import { CITIES } from '../../lib/cities';
import { useLocation } from '../../lib/location';
import { greatCircleBearing, haversineKm, KOTEL, norm360, turnAdvice } from '../../lib/geo';
import { usePrefs } from '../../lib/prefs';
import { fonts } from '../../lib/theme';

type Place = { lat: number; lon: number; place: string };

/** Browser compass: iOS gives webkitCompassHeading, others an absolute alpha (counter-clockwise). */
function headingFromOrientation(e: DeviceOrientationEvent): number | null {
  const ios = (e as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading;
  if (typeof ios === 'number') return ios;
  if (e.absolute && typeof e.alpha === 'number') return norm360(360 - e.alpha);
  return null;
}

export default function CompassScreen() {
  const { colors: c } = usePrefs();
  const { width } = useWindowDimensions();
  const { location, granted, retry } = useLocation();
  const [manual, setManual] = useState<Place | null>(null);
  const state = manual ? ({ kind: 'ready', ...manual } as const) : location;
  const place = manual?.place;
  const [heading, setHeading] = useState<number | null>(null);
  const smooth = useRef<number | null>(null);
  const [cityPicker, setCityPicker] = useState(false);
  const [view, setView] = useState<'route' | 'compass'>('route');

  const feedHeading = (raw: number) => {
    // Low-pass filter on the circle so the dial doesn't jitter or spin across 0°/360°.
    const prev = smooth.current;
    const next = prev === null ? raw : norm360(prev + ((((raw - prev) % 360) + 540) % 360 - 180) * 0.25);
    smooth.current = next;
    setHeading(next);
  };

  const pickCity = (id: string) => {
    const city = CITIES.find((x) => x.id === id)!;
    setManual({ lat: city.lat, lon: city.lon, place: city.label });
    setCityPicker(false);
  };

  // Web: listen to the browser's orientation sensor where it exists.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onOrient = (e: Event) => {
      const h = headingFromOrientation(e as DeviceOrientationEvent);
      if (h !== null) feedHeading(h);
    };
    window.addEventListener('deviceorientationabsolute', onOrient);
    window.addEventListener('deviceorientation', onOrient);
    return () => {
      window.removeEventListener('deviceorientationabsolute', onOrient);
      window.removeEventListener('deviceorientation', onOrient);
    };
  }, []);

  type OrientationWithPermission = { requestPermission?: () => Promise<'granted' | 'denied'> };
  const needsSensorTap =
    Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    typeof (window as unknown as { DeviceOrientationEvent?: OrientationWithPermission }).DeviceOrientationEvent?.requestPermission === 'function';
  const enableSensor = () => {
    const DOE = (window as unknown as { DeviceOrientationEvent: OrientationWithPermission }).DeviceOrientationEvent;
    DOE.requestPermission?.().catch(() => {});
  };

  const cityChips = (
    <View style={styles.chips}>
      {CITIES.map((ct) => (
        <Chip key={ct.id} label={ct.label} selected={place === ct.label} onPress={() => pickCity(ct.id)} />
      ))}
    </View>
  );

  // Device heading (native) once permission was given at app start.
  useEffect(() => {
    if (!granted || Platform.OS === 'web') return;
    let sub: Location.LocationSubscription | undefined;
    let alive = true;
    Location.watchHeadingAsync((h) => feedHeading(h.trueHeading >= 0 ? h.trueHeading : h.magHeading))
      .then((s) => (alive ? (sub = s) : s.remove()))
      .catch(() => {});
    return () => {
      alive = false;
      sub?.remove();
    };
  }, [granted]);

  const size = Math.min(width - 44, 380);

  if (state.kind !== 'ready') {
    return (
      <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={[styles.content, { alignItems: 'center', gap: 16 }]}>
        <Icon name="compass-outline" size={56} color={c.gold} />
        <T style={{ textAlign: 'center', fontSize: 18 }}>
          {state.kind === 'loading'
            ? 'מאתרים את המיקום שלכם…'
            : state.kind === 'denied'
              ? 'אין גישה למיקום. אפשר לאשר הרשאת מיקום, או לבחור עיר:'
              : `${state.message} אפשר גם לבחור עיר:`}
        </T>
        {state.kind !== 'loading' && <Button title="ניסיון נוסף עם המיקום" icon="restart" variant="ghost" onPress={retry} />}
        <Muted style={{ textAlign: 'center' }}>חישוב לפי עיר</Muted>
        {cityChips}
      </ScrollView>
    );
  }

  const bearing = greatCircleBearing(state.lat, state.lon, KOTEL.lat, KOTEL.lon);
  const distance = haversineKm(state.lat, state.lon, KOTEL.lat, KOTEL.lon);
  const h = heading ?? 0;
  const advice = heading === null ? null : turnAdvice(bearing, h);
  const rel = norm360(bearing - h); // angle of the Kotel relative to the top of the phone
  const aligned = advice?.kind === 'aligned';

  const northRel = norm360(-h);

  const badge =
    heading === null
      ? Platform.OS === 'web'
        ? `הכיוון לכותל: ${Math.round(bearing)}° מהצפון`
        : 'ממתינים לחיישן המצפן…'
      : aligned
        ? 'אתם מכוונים ✓'
        : `סובב ${advice?.kind === 'left' ? 'שמאלה' : 'ימינה'} ${advice && 'degrees' in advice ? advice.degrees : 0}°`;

  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={styles.content}>
      <View style={[styles.segment, { backgroundColor: c.goldSoft, borderColor: c.line }]} accessibilityRole="tablist">
        {([['route', 'הדרך לכותל', 'map-marker-path'], ['compass', 'כיוון תפילה', 'compass-outline']] as const).map(([id, label, icon]) => (
          <Pressable
            key={id}
            onPress={() => setView(id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: view === id }}
            style={[styles.segBtn, view === id && { backgroundColor: c.card, borderColor: c.gold }]}
          >
            <Icon name={icon} size={20} color={view === id ? c.gold : c.textMuted} />
            <Text style={{ color: view === id ? c.text : c.textMuted, fontFamily: fonts.uiBold, fontSize: 15 }}>{label}</Text>
          </Pressable>
        ))}
      </View>
      {view === 'route' ? (
        <RouteView
          lat={state.lat}
          lon={state.lon}
          placeLabel={place ? `מ${place}` : 'מהמיקום שלכם'}
          onChangePlace={() => setCityPicker(true)}
        />
      ) : (
      <>
      <H1 style={{ textAlign: 'center', fontSize: 27, lineHeight: 34 }}>מכוון לרחבת הכותל המערבי</H1>
      <Pressable onPress={() => setCityPicker(true)} accessibilityRole="button" style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
        <Text style={{ color: c.gold, fontFamily: fonts.uiMedium, fontSize: 15 }}>
          {place ? `לפי ${place}` : 'לפי המיקום שלכם'} · שינוי
        </Text>
      </Pressable>
      <Muted style={{ textAlign: 'center', fontSize: 16 }}>
        מרחק משוער: {distance < 1 ? `${Math.round(distance * 1000)} מ׳` : `${Math.round(distance).toLocaleString('he-IL')} ק״מ`} · כיוון {Math.round(bearing)}°
      </Muted>

      {!place && state.kind === 'ready' && 'accuracy' in state && (
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Muted style={{ textAlign: 'center', fontSize: 13 }}>
            {state.accuracy == null
              ? 'דיוק המיקום לא ידוע'
              : `דיוק המיקום: ±${state.accuracy < 1000 ? `${Math.round(state.accuracy)} מ׳` : `${(state.accuracy / 1000).toFixed(1)} ק״מ`}`}
          </Muted>
          {(state.accuracy == null || state.accuracy > 300) && (
            <>
              <Button title="בקשת מיקום מדויק" icon="crosshairs-gps" variant="ghost" onPress={retry} />
              <Muted style={{ textAlign: 'center', fontSize: 12 }}>
                אם הדיוק לא משתפר: בהגדרות הטלפון או הדפדפן, אשרו לאתר ״מיקום מדויק״ והפעילו GPS.
              </Muted>
            </>
          )}
        </View>
      )}
      <View style={{ marginTop: 2, marginBottom: 10 }}>
        <CompassDial size={size} rel={rel} northRel={northRel} aligned={aligned} label={`חוגת מצפן. ${badge}`} />
      </View>

      <View
        style={[styles.badge, { backgroundColor: aligned ? c.active : c.goldSoft, borderColor: aligned ? c.active : c.line, boxShadow: '0px 8px 18px rgba(107, 85, 48, 0.18)' }]}
        accessibilityLiveRegion="polite"
      >
        <Text style={{ color: aligned ? '#FFFFFF' : c.gold, fontFamily: fonts.uiBold, fontSize: 28 }}>{badge}</Text>
      </View>

      {heading === null && needsSensorTap && (
        <Button title="הפעלת חיישן הכיוון" icon="compass" variant="gold" onPress={enableSensor} style={{ marginTop: 12 }} />
      )}
      {heading === null && (
        <Muted style={{ textAlign: 'center', marginTop: 12 }}>
          אין חיישן כיוון זמין כאן, לכן החוגה מוצגת כשהצפון למעלה: כוונו את ראש הטלפון לצפון, והנקודה מראה את הכיוון לכותל.
        </Muted>
      )}
      <T style={{ textAlign: 'center', marginTop: 28, lineHeight: 26, color: c.text }}>
        דיוק המצפן מושפע ממגנטים, מכיסויים מתכתיים ומבנים. אם הכיוון קופץ, הזיזו את הטלפון בצורת הספרה 8, והתרחקו מרמקולים
        או ממשטחי מתכת. בתוך ירושלים החישוב מכוון לנקודת הכותל עצמה, לא רק ״מזרח״.
      </T>
      </>
      )}
      <BottomSheet visible={cityPicker} onClose={() => setCityPicker(false)} label="בחירת מיקום">
        <View style={{ paddingHorizontal: 20, gap: 12, paddingBottom: 8 }}>
          <T style={{ fontFamily: fonts.uiBold, fontSize: 19 }}>חישוב הכיוון לפי</T>
          <Button title="המיקום שלי (GPS)" icon="crosshairs-gps" variant="ghost" onPress={() => { setCityPicker(false); setManual(null); retry(); }} />
          {cityChips}
        </View>
      </BottomSheet>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, paddingBottom: 40, gap: 6 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  segment: { flexDirection: 'row', borderRadius: 999, borderWidth: 1, padding: 4, marginBottom: 14 },
  segBtn: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', minHeight: 44, borderRadius: 999, borderWidth: 1, borderColor: 'transparent' },
  badge: { alignSelf: 'center', paddingHorizontal: 36, paddingVertical: 16, borderRadius: 999, borderWidth: 1 },
});
