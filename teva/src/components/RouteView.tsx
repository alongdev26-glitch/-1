import { useEffect, useState } from 'react';
import { Linking, StyleSheet, View, useWindowDimensions } from 'react-native';
import { usePrefs } from '../lib/prefs';
import { fetchRouteToKotel, formatDuration, googleMapsUrl, wazeUrl, type Route } from '../lib/route';
import { fonts } from '../lib/theme';
import { RouteMap } from './RouteMap';
import { Button, Card, Icon, Muted, T } from './ui';
import { Dots } from './Loader';

/** The way to the Western Wall: road route on a map, distance and time, and buttons to navigate. */
export function RouteView({ lat, lon }: { lat: number; lon: number }) {
  const { colors: c, isDark } = usePrefs();
  const { height } = useWindowDimensions();
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const [result, setResult] = useState<{ key: string; route: Route | null } | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchRouteToKotel(lat, lon, ctrl.signal).then((route) => !ctrl.signal.aborted && setResult({ key, route }));
    return () => ctrl.abort();
    // key captures lat/lon at the precision that matters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const loading = result?.key !== key;
  const route = loading ? null : result.route;

  return (
    <View style={{ gap: 14 }}>

      <Card style={styles.summary}>
        <Icon name="car" size={30} color={c.gold} />
        <View style={{ flex: 1 }}>
          {loading ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <T>מחשבים מסלול</T>
              <Dots size={7} />
            </View>
          ) : route ? (
            <>
              <Muted style={{ fontSize: 13 }}>זמן נסיעה לכותל</Muted>
              <T style={{ fontFamily: fonts.uiBold, fontSize: 20 }}>
                {Math.round(route.distanceKm).toLocaleString('he-IL')} ק״מ · {formatDuration(route.durationMin)}
              </T>
              <Muted>נסיעה ברכב, לפי מפות OpenStreetMap</Muted>
            </>
          ) : (
            <>
              <T style={{ fontFamily: fonts.uiBold }}>לא הצלחנו לחשב מסלול כאן</T>
              <Muted>אפשר לנווט ישר ב-Waze או ב-Google Maps.</Muted>
            </>
          )}
        </View>
      </Card>

      <RouteMap from={{ lat, lon }} route={route} height={Math.min(420, Math.max(280, height * 0.42))} gold={c.gold} dark={isDark} />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button title="ניווט ב-Waze" icon="waze" variant="gold" onPress={() => Linking.openURL(wazeUrl)} style={{ flex: 1 }} />
        <Button title="Google Maps" icon="google-maps" variant="primary" onPress={() => Linking.openURL(googleMapsUrl)} style={{ flex: 1 }} />
      </View>
      <Muted style={{ textAlign: 'center', fontSize: 13 }}>הניווט עם הנחיות קוליות נפתח באפליקציית המפות שבחרתם.</Muted>
    </View>
  );
}

const styles = StyleSheet.create({
  summary: { flexDirection: 'row', alignItems: 'center', gap: 14 },
});
