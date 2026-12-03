import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../../components/BottomSheet';
import { RouteView } from '../../components/RouteView';
import { Button, Chip, H1, Muted, T } from '../../components/ui';
import { CITIES } from '../../lib/cities';
import { useLocation } from '../../lib/location';
import { usePrefs } from '../../lib/prefs';
import { fonts } from '../../lib/theme';
import { Loader } from '../../components/Loader';

type Place = { lat: number; lon: number; place: string };

/** The road to the Western Wall from where you are: drive time, map and navigation buttons. */
export default function RouteScreen() {
  const { colors: c } = usePrefs();
  const { location, retry } = useLocation();
  const [manual, setManual] = useState<Place | null>(null);
  const [picker, setPicker] = useState(false);
  const from = manual ?? (location.kind === 'ready' ? { lat: location.lat, lon: location.lon, place: '' } : null);

  const chips = (
    <View style={styles.chips}>
      {CITIES.map((ct) => (
        <Chip
          key={ct.id}
          label={ct.label}
          selected={manual?.place === ct.label}
          onPress={() => {
            setManual({ lat: ct.lat, lon: ct.lon, place: ct.label });
            setPicker(false);
          }}
        />
      ))}
    </View>
  );

  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={styles.content}>
      <H1 style={{ textAlign: 'center', fontSize: 27, lineHeight: 34 }}>הדרך לכותל המערבי</H1>
      {from ? (
        <>
          <Pressable onPress={() => setPicker(true)} accessibilityRole="button" style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
            <Text style={{ color: c.gold, fontFamily: fonts.uiMedium, fontSize: 15 }}>
              {manual ? `מ${manual.place}` : 'מהמיקום שלכם'} · שינוי
            </Text>
          </Pressable>
          <RouteView lat={from.lat} lon={from.lon} />
        </>
      ) : location.kind === 'loading' ? (
        <View style={{ alignItems: 'center', gap: 12, marginTop: 24 }}>
          <Loader label="מאתרים את המיקום שלכם…" style={{ paddingVertical: 8 }} />
          <Muted>אפשר גם לבחור עיר:</Muted>
          {chips}
        </View>
      ) : (
        <View style={{ alignItems: 'center', gap: 12, marginTop: 16 }}>
          <T style={{ textAlign: 'center' }}>אין גישה למיקום. אשרו הרשאת מיקום, או בחרו עיר:</T>
          <Button title="ניסיון נוסף עם המיקום" icon="crosshairs-gps" variant="ghost" onPress={retry} />
          {chips}
        </View>
      )}

      <BottomSheet visible={picker} onClose={() => setPicker(false)} label="נקודת מוצא">
        <View style={{ paddingHorizontal: 20, gap: 12, paddingBottom: 8 }}>
          <T style={{ fontFamily: fonts.uiBold, fontSize: 19 }}>יוצאים מ…</T>
          <Button
            title="המיקום שלי (GPS)"
            icon="crosshairs-gps"
            variant="ghost"
            onPress={() => {
              setPicker(false);
              setManual(null);
              retry();
            }}
          />
          {chips}
        </View>
      </BottomSheet>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40, gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
});
