import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, Line, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';
import { BottomSheet } from '../../components/BottomSheet';
import { Button, Chip, H1, Icon, Muted, T } from '../../components/ui';
import { CITIES } from '../../lib/cities';
import { greatCircleBearing, haversineKm, KOTEL, norm360, turnAdvice } from '../../lib/geo';
import { usePrefs } from '../../lib/prefs';
import { fonts, radius } from '../../lib/theme';

type State =
  | { kind: 'loading' }
  | { kind: 'denied' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; lat: number; lon: number; place?: string };

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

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
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [heading, setHeading] = useState<number | null>(null);
  const smooth = useRef<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [cityPicker, setCityPicker] = useState(false);

  const feedHeading = (raw: number) => {
    // Low-pass filter on the circle so the dial doesn't jitter or spin across 0°/360°.
    const prev = smooth.current;
    const next = prev === null ? raw : norm360(prev + ((((raw - prev) % 360) + 540) % 360 - 180) * 0.25);
    smooth.current = next;
    setHeading(next);
  };

  const pickCity = (id: string) => {
    const city = CITIES.find((x) => x.id === id)!;
    setState({ kind: 'ready', lat: city.lat, lon: city.lon, place: city.label });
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

  const cityChips = (
    <View style={styles.chips}>
      {CITIES.map((ct) => (
        <Chip key={ct.id} label={ct.label} selected={state.kind === 'ready' && state.place === ct.label} onPress={() => pickCity(ct.id)} />
      ))}
    </View>
  );

  useEffect(() => {
    let sub: Location.LocationSubscription | undefined;
    let alive = true;
    (async () => {
      setState({ kind: 'loading' });
      // Some browsers and embedded views never answer the permission prompt; give up after a while.
      const perm = await withTimeout(Location.requestForegroundPermissionsAsync(), 8000).catch(() => null);
      if (!alive) return;
      if (perm?.status !== 'granted') return setState({ kind: 'denied' });
      try {
        const pos = await withTimeout(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }), 15000);
        if (!alive) return;
        setState({ kind: 'ready', lat: pos.coords.latitude, lon: pos.coords.longitude });
      } catch {
        if (alive) setState({ kind: 'error', message: 'לא הצלחנו לקבל מיקום. ודאו שה-GPS פעיל.' });
        return;
      }
      if (Platform.OS === 'web') return;
      sub = await Location.watchHeadingAsync((h) => feedHeading(h.trueHeading >= 0 ? h.trueHeading : h.magHeading));
    })();
    return () => {
      alive = false;
      sub?.remove();
    };
  }, [attempt]);

  const size = Math.min(width - 48, 340);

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
        {state.kind !== 'loading' && <Button title="ניסיון נוסף עם המיקום" icon="restart" variant="ghost" onPress={() => setAttempt((a) => a + 1)} />}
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

  const r = size / 2;
  const ring = r - 6;
  const dotR = ring - 26;
  const dotX = r + dotR * Math.sin((rel * Math.PI) / 180);
  const dotY = r - dotR * Math.cos((rel * Math.PI) / 180);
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
      <H1 style={{ textAlign: 'center' }}>מכוון לרחבת הכותל המערבי</H1>
      <Pressable onPress={() => setCityPicker(true)} accessibilityRole="button" style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
        <Text style={{ color: c.gold, fontFamily: fonts.uiMedium, fontSize: 15 }}>
          {state.place ? `לפי ${state.place}` : 'לפי המיקום שלכם'} · שינוי
        </Text>
      </Pressable>
      <Muted style={{ textAlign: 'center', fontSize: 16 }}>
        מרחק משוער: {distance < 1 ? `${Math.round(distance * 1000)} מ׳` : `${Math.round(distance).toLocaleString('he-IL')} ק״מ`} · כיוון {Math.round(bearing)}°
      </Muted>

      <View
        style={{ width: size, height: size, alignSelf: 'center', marginVertical: 28 }}
        accessible
        accessibilityLabel={`חוגת מצפן. ${badge}`}
      >
        <Svg width={size} height={size}>
          <Defs>
            <RadialGradient id="face" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={c.card} />
              <Stop offset="1" stopColor={c.goldSoft} />
            </RadialGradient>
          </Defs>
          <Circle cx={r} cy={r} r={ring} fill="url(#face)" stroke={aligned ? c.active : c.gold} strokeWidth={aligned ? 7 : 5} />
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i * 15 * Math.PI) / 180;
            const major = i % 6 === 0;
            const r1 = ring - 14;
            const r2 = ring - (major ? 36 : 24);
            return (
              <Line
                key={i}
                x1={r + r1 * Math.sin(a)}
                y1={r - r1 * Math.cos(a)}
                x2={r + r2 * Math.sin(a)}
                y2={r - r2 * Math.cos(a)}
                stroke={c.gold}
                strokeOpacity={major ? 0.9 : 0.5}
                strokeWidth={major ? 4 : 2.5}
                strokeLinecap="round"
              />
            );
          })}
          {heading !== null && (
            <SvgText
              x={r + (ring - 54) * Math.sin((northRel * Math.PI) / 180)}
              y={r - (ring - 54) * Math.cos((northRel * Math.PI) / 180) + 6}
              fill={c.textMuted}
              fontSize="16"
              fontWeight="bold"
              textAnchor="middle"
            >
              צ
            </SvgText>
          )}
          <Circle cx={dotX} cy={dotY} r={30} fill={c.gold} opacity={0.18} />
          <Circle cx={dotX} cy={dotY} r={20} fill="#FFFFFF" />
          <Circle cx={dotX} cy={dotY} r={12} fill={c.gold} />
          <Circle cx={dotX} cy={dotY} r={5} fill="#FFFFFF" />
          <Circle cx={r} cy={r} r={size * 0.15} fill="#FFFFFF" />
        </Svg>
        <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
          <Icon name="cellphone" size={size * 0.13} color={c.gold} />
        </View>
      </View>

      <View style={[styles.badge, { backgroundColor: aligned ? c.active : c.goldSoft }]} accessibilityLiveRegion="polite">
        <Text style={{ color: aligned ? '#FFFFFF' : c.gold, fontFamily: fonts.uiBold, fontSize: 26 }}>{badge}</Text>
      </View>

      {heading === null && (
        <Muted style={{ textAlign: 'center', marginTop: 12 }}>
          אין חיישן כיוון זמין כאן, לכן החוגה מוצגת כשהצפון למעלה: כוונו את ראש הטלפון לצפון, והנקודה מראה את הכיוון לכותל.
        </Muted>
      )}
      <T style={{ textAlign: 'center', marginTop: 28, lineHeight: 26, color: c.text }}>
        דיוק המצפן מושפע ממגנטים, מכיסויים מתכתיים ומבנים. אם הכיוון קופץ, הזיזו את הטלפון בצורת הספרה 8, והתרחקו מרמקולים
        או ממשטחי מתכת. בתוך ירושלים החישוב מכוון לנקודת הכותל עצמה, לא רק ״מזרח״.
      </T>
      <BottomSheet visible={cityPicker} onClose={() => setCityPicker(false)} label="בחירת מיקום">
        <View style={{ paddingHorizontal: 20, gap: 12, paddingBottom: 8 }}>
          <T style={{ fontFamily: fonts.uiBold, fontSize: 19 }}>חישוב הכיוון לפי</T>
          <Button title="המיקום שלי (GPS)" icon="crosshairs-gps" variant="ghost" onPress={() => { setCityPicker(false); setAttempt((a) => a + 1); }} />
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
  badge: { alignSelf: 'center', paddingHorizontal: 32, paddingVertical: 16, borderRadius: radius.card + 4 },
});
