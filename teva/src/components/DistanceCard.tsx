import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { usePrefs } from '../lib/prefs';
import { fetchRouteToKotel, formatDuration, type Route } from '../lib/route';
import { fonts, radius } from '../lib/theme';
import { Icon } from './ui';

const km = (d: number) => (d < 1 ? `${Math.round(d * 1000)} מ׳` : `${Math.round(d).toLocaleString('he-IL')} ק״מ`);

/** Distance to the Kotel, prominent: in a straight line (what the compass points along) and by road. */
export function DistanceCard({ lat, lon, straightKm, bearing }: { lat: number; lon: number; straightKm: number; bearing: number }) {
  const c = usePrefs().colors;
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const [road, setRoad] = useState<{ key: string; route: Route | null } | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchRouteToKotel(lat, lon, ctrl.signal).then((route) => !ctrl.signal.aborted && setRoad({ key, route }));
    return () => ctrl.abort();
    // key captures the position at the precision that matters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const route = road?.key === key ? road.route : null;

  return (
    <View style={[styles.card, { backgroundColor: c.card, borderColor: c.line }]} accessible accessibilityLabel={`מרחק לכותל: ${km(straightKm)} בקו אוויר${route ? `, ${km(route.distanceKm)} בכביש` : ''}`}>
      <View style={styles.main}>
        <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: 34, lineHeight: 40 }}>{km(straightKm)}</Text>
        <Text style={{ color: c.gold, fontFamily: fonts.uiBold, fontSize: 15 }}>בקו אוויר לכותל · כיוון {Math.round(bearing)}°</Text>
      </View>
      {straightKm >= 1 && (
        <View style={[styles.road, { borderTopColor: c.line }]}>
          <Icon name="car" size={20} color={c.textMuted} />
          <Text style={{ color: c.textMuted, fontFamily: fonts.uiMedium, fontSize: 15 }}>
            {route ? `בכביש: ${km(route.distanceKm)} · ${formatDuration(route.durationMin)}` : 'מחשבים מרחק בכביש…'}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.card, overflow: 'hidden', marginTop: 4 },
  main: { alignItems: 'center', paddingVertical: 12, gap: 2 },
  road: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderTopWidth: StyleSheet.hairlineWidth },
});
