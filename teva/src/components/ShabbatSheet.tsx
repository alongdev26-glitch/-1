import { flags, HDate, type Event } from '@hebcal/core';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { resolveCity } from '../lib/cities';
import { hebrewDateLong } from '../lib/leyning';
import { usePrefs } from '../lib/prefs';
import { useReading } from '../lib/reading';
import { shabbatTimes } from '../lib/shabbat';
import { fonts, radius } from '../lib/theme';
import { BottomSheet } from './BottomSheet';
import { Candle } from './Candle';
import { Icon, Muted } from './ui';

const DAY = (d: Date) => d.toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' });

/** Opens from a Shabbat in the calendar: candle lighting on Friday and Shabbat's end on Saturday night. */
export function ShabbatSheet({ date, events, onClose }: { date: Date | null; events: Event[]; onClose: () => void }) {
  const { colors: c, prefs } = usePrefs();
  const r = useReading();
  const city = resolveCity(prefs);
  const info = useMemo(() => {
    if (!date) return null;
    const hd = new HDate(date);
    const fri = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
    const parsha = events.find((e) => e.getFlags() & flags.PARSHA_HASHAVUA) as (Event & { parsha?: string[] }) | undefined;
    const others = events.filter((e) => e !== parsha).map((e) => e.render('he-x-NoNikud'));
    return { hd, fri, times: shabbatTimes(hd, city), parsha, others };
  }, [date, events, city]);

  const openReading = () => {
    const name = info?.parsha?.parsha?.[0];
    if (!name) return;
    r.openParasha(name);
    onClose();
    router.navigate('/');
  };

  return (
    <BottomSheet visible={!!info} onClose={onClose} label="זמני שבת">
      {info && (
        <View style={{ paddingHorizontal: 22, paddingBottom: 22, gap: 16 }}>
          <View style={{ alignItems: 'center', gap: 2 }}>
            <Text style={{ color: c.textMuted, fontFamily: fonts.uiMedium, fontSize: 15 }}>שבת שלום</Text>
            <Text style={{ color: c.text, fontFamily: fonts.scriptureBold, fontSize: 40, lineHeight: 52, textAlign: 'center' }} accessibilityRole="header">
              {info.parsha ? info.parsha.render('he-x-NoNikud') : 'שבת'}
            </Text>
            <Text style={{ color: c.gold, fontFamily: fonts.uiBold, fontSize: 16 }}>{hebrewDateLong(info.hd)}</Text>
            {info.others.map((o) => (
              <Muted key={o} style={{ color: c.active }}>{o}</Muted>
            ))}
          </View>

          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={[styles.box, { backgroundColor: c.goldSoft, borderColor: c.line }]}>
              <View style={styles.iconRow}>
                <Candle size={30} />
                <Candle size={30} />
              </View>
              <Text style={[styles.label, { color: c.text }]}>כניסת שבת</Text>
              <Text style={[styles.sub, { color: c.textMuted }]}>הדלקת נרות</Text>
              <Text style={[styles.time, { color: c.text }]}>{info.times.candles ?? '—'}</Text>
              <Text style={[styles.sub, { color: c.textMuted }]}>{DAY(info.fri)}</Text>
            </View>
            <View style={[styles.box, { backgroundColor: c.player, borderColor: c.player }]}>
              <View style={styles.iconRow}>
                <Icon name="weather-night" size={30} color="#D4AD5C" />
                <Icon name="star-four-points" size={16} color="#D4AD5C" />
              </View>
              <Text style={[styles.label, { color: '#F1EADB' }]}>יציאת שבת</Text>
              <Text style={[styles.sub, { color: '#B2A891' }]}>הבדלה</Text>
              <Text style={[styles.time, { color: '#F1EADB' }]}>{info.times.havdalah ?? '—'}</Text>
              <Text style={[styles.sub, { color: '#B2A891' }]}>{DAY(info.hd.greg())} בערב</Text>
            </View>
          </View>

          {info.parsha && (
            <Pressable onPress={openReading} accessibilityRole="button" style={({ pressed }) => [styles.cta, { backgroundColor: c.gold, opacity: pressed ? 0.8 : 1 }]}>
              <Icon name="book-open-page-variant" size={20} color={c.onGold} />
              <Text style={{ color: c.onGold, fontFamily: fonts.uiBold, fontSize: 16 }}>לקריאת הפרשה</Text>
            </Pressable>
          )}
          <Muted style={{ textAlign: 'center', fontSize: 12 }}>הזמנים לפי {city.label}. יש לבדוק מול לוח מקומי.</Muted>
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 18, paddingHorizontal: 8, borderRadius: radius.card, borderWidth: 1 },
  iconRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 34, marginBottom: 6 },
  label: { fontFamily: fonts.uiBold, fontSize: 17 },
  sub: { fontFamily: fonts.ui, fontSize: 13, textAlign: 'center' },
  time: { fontFamily: fonts.uiBold, fontSize: 34, lineHeight: 42, marginVertical: 2 },
  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 54, borderRadius: 999 },
});
