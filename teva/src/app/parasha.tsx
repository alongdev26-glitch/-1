import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DvarTorah } from '../components/DvarTorah';
import { ScreenFrame } from '../components/ScreenFrame';
import { Button, Card, Icon, Muted, SectionTitle, T } from '../components/ui';
import { resolveCity } from '../lib/cities';
import { hebrewDateLong, parashaReading, portionRefHe, upcomingShabbatot } from '../lib/leyning';
import { usePrefs } from '../lib/prefs';
import { useReading } from '../lib/reading';
import { shabbatTimes } from '../lib/shabbat';
import { fonts, radius } from '../lib/theme';

/** This week's parasha: name, date, Shabbat times, aliyot (each opens the reading) and haftarah. */
export default function ParashaScreen() {
  const { colors: c, prefs } = usePrefs();
  const r = useReading();
  const city = resolveCity(prefs);
  const shabbatot = useMemo(() => upcomingShabbatot(new Date(), 6, city.il), [city.il]);
  const [idx, setIdx] = useState(0);
  const s = shabbatot[idx];
  const reading = useMemo(() => (s ? parashaReading(s.date, city.il, s.parasha) : null), [s, city.il]);
  const times = useMemo(() => (s ? shabbatTimes(s.date, city) : null), [s, city]);
  const firstName = (s?.event as { parsha?: string[] } | undefined)?.parsha?.[0] ?? '';

  const open = (key?: string) => {
    r.openParasha(firstName, key);
    router.navigate('/');
  };

  if (!s || !reading) return <ScreenFrame title="פרשת השבוע"><View /></ScreenFrame>;

  const torah = reading.portions.filter((p) => p.key !== 'H');
  const haftarah = reading.portions.find((p) => p.key === 'H');
  const special = reading.portions.find((p) => p.key === 'M')?.ranges[0]?.k !== torah[0]?.ranges[0]?.k;

  return (
    <ScreenFrame title="פרשת השבוע">
      <ScrollView contentContainerStyle={{ padding: 18, gap: 14, paddingBottom: 40 }}>
        <View style={[styles.hero, { backgroundColor: c.goldSoft, borderColor: c.line }]}>
          <Text style={{ color: c.textMuted, fontFamily: fonts.uiMedium, fontSize: 15 }}>
            {idx === 0 ? 'פרשת השבוע' : 'פרשה בשבת'}
          </Text>
          <Text style={{ color: c.text, fontFamily: fonts.scriptureBold, fontSize: 52, lineHeight: 64, textAlign: 'center' }} accessibilityRole="header">
            {s.parasha}
          </Text>
          <Text style={{ color: c.gold, fontFamily: fonts.uiBold, fontSize: 18 }}>שבת · {hebrewDateLong(s.date)}</Text>
          <Muted>{s.date.greg().toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric' })}</Muted>
          {special && <Muted style={{ color: c.gold }}>בשבת זו קוראים גם קריאה מיוחדת במפטיר</Muted>}
        </View>

        {times && (times.candles || times.havdalah) && (
          <Card style={styles.times}>
            <View style={styles.time}>
              <Icon name="candle" color={c.gold} />
              <Muted>הדלקת נרות</Muted>
              <T style={{ fontFamily: fonts.uiBold, fontSize: 22 }}>{times.candles ?? '—'}</T>
            </View>
            <View style={{ width: 1, backgroundColor: c.line }} />
            <View style={styles.time}>
              <Icon name="weather-night" color={c.gold} />
              <Muted>הבדלה</Muted>
              <T style={{ fontFamily: fonts.uiBold, fontSize: 22 }}>{times.havdalah ?? '—'}</T>
            </View>
          </Card>
        )}
        <Muted style={{ textAlign: 'center', fontSize: 12, marginTop: -6 }}>לפי {city.label}</Muted>

        <Button title="לקריאת הפרשה" icon="book-open-page-variant" variant="gold" onPress={() => open()} style={{ minHeight: 58 }} />

        {torah[0] && <DvarTorah first={torah[0].ranges[0]} parasha={s.parasha} />}

        <SectionTitle>העליות</SectionTitle>
        <Card style={{ paddingVertical: 4 }}>
          {torah.map((p, i) => (
            <Pressable
              key={p.key}
              onPress={() => open(p.key)}
              accessibilityRole="button"
              accessibilityLabel={`${p.label}: ${portionRefHe(p)}`}
              style={({ pressed }) => [styles.row, i < torah.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.line }, pressed && { opacity: 0.6 }]}
            >
              <T style={{ fontFamily: fonts.uiBold, fontSize: 17, minWidth: 64 }}>{p.label}</T>
              <Muted style={{ flex: 1, fontSize: 15 }}>{portionRefHe(p)}</Muted>
              <Icon name="chevron-left" color={c.textMuted} />
            </Pressable>
          ))}
        </Card>
        {haftarah && (
          <>
            <SectionTitle>הפטרה</SectionTitle>
            <Card style={styles.row}>
              <Icon name="book-open-variant" color={c.gold} />
              <T style={{ flex: 1 }}>{portionRefHe(haftarah)}</T>
            </Card>
          </>
        )}

        <SectionTitle>השבתות הבאות</SectionTitle>
        <View style={styles.next}>
          {shabbatot.map((x, i) => (
            <Pressable
              key={x.date.abs()}
              onPress={() => setIdx(i)}
              accessibilityRole="button"
              accessibilityState={{ selected: i === idx }}
              style={[styles.chip, { backgroundColor: i === idx ? c.active : c.card, borderColor: i === idx ? c.active : c.line }]}
            >
              <Text style={{ color: i === idx ? '#FFFFFF' : c.text, fontFamily: fonts.uiBold, fontSize: 16 }}>{x.parasha}</Text>
              <Text style={{ color: i === idx ? '#F2E8D2' : c.textMuted, fontFamily: fonts.ui, fontSize: 12 }}>{hebrewDateLong(x.date)}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 4, padding: 22, borderRadius: radius.card + 4, borderWidth: 1 },
  times: { flexDirection: 'row', paddingVertical: 12 },
  time: { flex: 1, alignItems: 'center', gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54 },
  next: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderRadius: radius.chip, paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center', minHeight: 44 },
});
