import { flags, HDate, HebrewCalendar, Location, Zmanim, type Event } from '@hebcal/core';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../../components/BottomSheet';
import { ShabbatSheet } from '../../components/ShabbatSheet';
import { Card, Chip, Icon, IconButton, Muted, SectionTitle, T } from '../../components/ui';
import { CITIES, resolveCity } from '../../lib/cities';
import { syncGps } from '../../lib/gpsSync';
import { GpsSyncOverlay } from '../../components/GpsSyncOverlay';
import { gematria } from '../../lib/hebrew';
import { hebrewDateLong, hebrewMonthName, upcomingShabbatot } from '../../lib/leyning';
import { NUSACHOT, usePrefs } from '../../lib/prefs';
import { fonts, minTouch } from '../../lib/theme';

const GREG_MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
const WEEKDAYS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'שבת'];

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** Short gold label for a calendar cell. */
function shortLabel(e: Event): string {
  const he = e.render('he-x-NoNikud');
  if (e.getFlags() & flags.PARSHA_HASHAVUA) return he.replace('פרשת ', '');
  if (e.getFlags() & flags.ROSH_CHODESH) return 'ר״ח';
  return he.replace(/^חג ה?/, '').replace(/:.*$/, '').split(' ').slice(0, 2).join(' ');
}

export default function CalendarScreen() {
  const { colors: c, prefs, setPref } = usePrefs();
  const city = resolveCity(prefs);
  const today = useMemo(() => new Date(), []);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState<Date>(today);
  const [settings, setSettings] = useState(false);
  const [shabbatSheet, setShabbatSheet] = useState<Date | null>(null);
  const [gpsBusy, setGpsBusy] = useState(false);

  const location = useMemo(
    () => new Location(city.lat, city.lon, city.il, city.tz, city.label, city.il ? 'IL' : undefined, undefined, city.elevation ?? 0),
    [city],
  );

  const { cells, events, hebrewRange } = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
    const evs = HebrewCalendar.calendar({
      start: first, end: last, sedrot: true, il: city.il, noMinorFast: false, noSpecialShabbat: true, noModern: false,
    });
    const byDay = new Map<number, Event[]>();
    for (const e of evs) {
      const d = e.getDate().greg().getDate();
      byDay.set(d, [...(byDay.get(d) ?? []), e]);
    }
    const out: (Date | null)[] = Array.from({ length: first.getDay() }, () => null);
    for (let d = 1; d <= last.getDate(); d++) out.push(new Date(month.getFullYear(), month.getMonth(), d));
    while (out.length % 7) out.push(null);
    const h1 = new HDate(first);
    const h2 = new HDate(last);
    const m1 = hebrewMonthName(h1);
    const m2 = hebrewMonthName(h2);
    const range = m1 === m2 ? `${m1} ${gematria(h2.getFullYear() % 1000)}` : `${m1}–${m2} ${gematria(h2.getFullYear() % 1000)}`;
    return { cells: out, events: byDay, hebrewRange: range };
  }, [month, city.il]);

  const zmanim = useMemo(() => {
    const z = new Zmanim(location, selected, true);
    const fmt = (d: Date) =>
      Number.isNaN(d.getTime()) ? '—' : d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit', timeZone: city.tz });
    return [
      ['עלות השחר', fmt(z.alotHaShachar())],
      ['הנץ החמה', fmt(z.sunrise())],
      ['סוף זמן ק״ש (גר״א)', fmt(z.sofZmanShma())],
      ['סוף זמן תפילה (גר״א)', fmt(z.sofZmanTfilla())],
      ['חצות היום', fmt(z.chatzot())],
      ['מנחה גדולה', fmt(z.minchaGedola())],
      ['פלג המנחה', fmt(z.plagHaMincha())],
      ['שקיעה', fmt(z.sunset())],
      ['צאת הכוכבים', fmt(z.tzeit())],
    ];
  }, [location, selected, city.tz]);

  const shabbatot = useMemo(() => upcomingShabbatot(today, 6, city.il), [today, city.il]);
  const nusach = NUSACHOT.find((t) => t.id === prefs.nusach)?.label;
  const selectedEvents = events.get(selected.getDate()) ?? [];
  const selectedInMonth = selected.getMonth() === month.getMonth() && selected.getFullYear() === month.getFullYear();

  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}>
      <Card style={styles.personal}>
        <Pressable onPress={() => setSettings(true)} accessibilityRole="button" accessibilityLabel="הגדרות הלוח" style={[styles.settingsBtn, { backgroundColor: c.goldSoft }]}>
          <Icon name="tune-variant" color={c.gold} size={28} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <T style={{ fontFamily: fonts.uiBold, fontSize: 21 }}>הלוח האישי שלי</T>
          <Muted numberOfLines={1}>{city.label} · {city.il ? 'ארץ ישראל' : 'חו״ל'} · נוסח {nusach}</Muted>
        </View>
      </Card>

      {shabbatot[0] && (
        <Pressable
          onPress={() => router.push('/parasha')}
          accessibilityRole="button"
          accessibilityLabel={`פרשת השבוע: ${shabbatot[0].parasha}`}
          style={({ pressed }) => [styles.parashaHero, { backgroundColor: c.goldSoft, borderColor: c.line, opacity: pressed ? 0.8 : 1 }]}
        >
          <Text style={{ color: c.textMuted, fontFamily: fonts.uiMedium, fontSize: 15 }}>פרשת השבוע</Text>
          <Text style={{ color: c.text, fontFamily: fonts.scriptureBold, fontSize: 46, lineHeight: 58 }}>{shabbatot[0].parasha}</Text>
          <Text style={{ color: c.gold, fontFamily: fonts.uiBold, fontSize: 16 }}>
            שבת · {hebrewDateLong(shabbatot[0].date)} · לפרטים ולעליות ›
          </Text>
        </Pressable>
      )}

      <Card style={{ paddingHorizontal: 8 }}>
        <View style={styles.monthHeader}>
          <IconButton name="chevron-right" label="החודש הקודם" onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} />
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: 28 }} accessibilityRole="header">
              {GREG_MONTHS[month.getMonth()]} {month.getFullYear()}
            </Text>
            <Text style={{ color: c.gold, fontFamily: fonts.uiMedium, fontSize: 17 }}>{hebrewRange}</Text>
          </View>
          <IconButton name="chevron-left" label="החודש הבא" onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} />
        </View>

        <View style={styles.week}>
          {WEEKDAYS.map((d) => (
            <Text key={d} style={[styles.weekday, { color: c.textMuted }]}>{d}</Text>
          ))}
        </View>

        {Array.from({ length: cells.length / 7 }, (_, w) => (
          <View key={w} style={styles.week}>
            {cells.slice(w * 7, w * 7 + 7).map((d, i) => {
              if (!d) return <View key={i} style={[styles.cell, i === 6 && { backgroundColor: c.goldSoft, opacity: 0.5 }]} />;
              const hd = new HDate(d);
              const isToday = sameDay(d, today);
              const isSel = sameDay(d, selected);
              const evs = events.get(d.getDate()) ?? [];
              const label = evs.length ? shortLabel(evs[0]) : '';
              const fg = isToday ? '#FFFFFF' : c.text;
              return (
                <Pressable
                  key={i}
                  onPress={() => {
                    setSelected(d);
                    if (i === 6) setShabbatSheet(d);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`${d.getDate()} ${GREG_MONTHS[d.getMonth()]}, ${hebrewDateLong(hd)}${label ? ', ' + label : ''}`}
                  accessibilityState={{ selected: isSel }}
                  style={[
                    styles.cell,
                    i === 6 && { backgroundColor: c.goldSoft },
                    isToday && { backgroundColor: c.gold },
                    isSel && !isToday && { borderWidth: 1.5, borderColor: c.gold },
                  ]}
                >
                  <Text style={{ color: isToday ? '#FFFFFF' : c.textMuted, fontFamily: fonts.uiMedium, fontSize: 12 }}>{d.getDate()}</Text>
                  <Text style={{ color: fg, fontFamily: fonts.scriptureBold, fontSize: 21 }}>{gematria(hd.getDate())}</Text>
                  <Text
                    numberOfLines={2}
                    style={{
                      color: isToday ? '#FFFFFF' : i === 6 ? c.active : c.gold,
                      fontFamily: fonts.uiBold,
                      fontSize: i === 6 ? 14 : 12,
                      lineHeight: i === 6 ? 17 : 15,
                      textAlign: 'center',
                      minHeight: 17,
                    }}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </Card>

      {selectedInMonth && (
        <Card style={{ gap: 6 }}>
          <T style={{ fontFamily: fonts.uiBold, fontSize: 20 }}>{hebrewDateLong(new HDate(selected))}</T>
          {selectedEvents.map((e) => (
            <T key={e.getDesc()} style={{ color: c.gold, fontFamily: fonts.uiMedium }}>{e.render('he-x-NoNikud')}</T>
          ))}
          <View style={{ marginTop: 6 }}>
            {zmanim.map(([name, time]) => (
              <View key={name} style={[styles.zmanRow, { borderBottomColor: c.line }]}>
                <T>{name}</T>
                <T style={{ fontFamily: fonts.uiBold }}>{time}</T>
              </View>
            ))}
          </View>
          <Muted style={{ fontSize: 12 }}>הזמנים לפי {city.label}. יש לבדוק מול לוח מקומי לפני הסתמכות הלכתית.</Muted>
        </Card>
      )}

      <SectionTitle>השבתות הקרובות</SectionTitle>
      <Card style={{ paddingVertical: 4 }}>
        {shabbatot.map((s, i) => (
          <View key={s.date.abs()} style={[styles.zmanRow, i === shabbatot.length - 1 && { borderBottomWidth: 0 }, { borderBottomColor: c.line, minHeight: 56 }]}>
            <T style={{ fontFamily: fonts.uiBold, fontSize: 18 }}>{s.parasha}</T>
            <View style={{ alignItems: 'flex-end' }}>
              <T>{hebrewDateLong(s.date)}</T>
              <Muted style={{ fontSize: 12 }}>{s.date.greg().toLocaleDateString('he-IL', { day: 'numeric', month: 'long' })}</Muted>
            </View>
          </View>
        ))}
      </Card>

      <ShabbatSheet
        date={shabbatSheet}
        events={shabbatSheet ? (events.get(shabbatSheet.getDate()) ?? []) : []}
        onClose={() => setShabbatSheet(null)}
      />
      <GpsSyncOverlay visible={gpsBusy} />
      <BottomSheet visible={settings} onClose={() => setSettings(false)} label="הגדרות הלוח">
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
          <T style={{ fontFamily: fonts.uiBold, fontSize: 20 }}>עיר</T>
          <View style={styles.chips}>
            <Chip
              label={gpsBusy ? 'מאתרים…' : prefs.city === 'gps' && prefs.gps ? `GPS · ${prefs.gps.label}` : 'סנכרון עם GPS'}
              selected={prefs.city === 'gps'}
              onPress={() => {
                setGpsBusy(true);
                syncGps(setPref).catch(() => {}).finally(() => setGpsBusy(false));
              }}
            />
            {CITIES.map((ct) => (
              <Chip key={ct.id} label={ct.label} selected={ct.id === prefs.city} onPress={() => setPref('city', ct.id)} />
            ))}
          </View>
          <T style={{ fontFamily: fonts.uiBold, fontSize: 20, marginTop: 8 }}>נוסח</T>
          <View style={styles.chips}>
            {NUSACHOT.map((t) => (
              <Chip key={t.id} label={t.label} selected={t.id === prefs.nusach} onPress={() => setPref('nusach', t.id)} />
            ))}
          </View>
        </ScrollView>
      </BottomSheet>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  personal: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  parashaHero: { alignItems: 'center', gap: 2, paddingVertical: 18, paddingHorizontal: 16, borderRadius: 26, borderWidth: 1 },
  settingsBtn: { width: 60, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  monthHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  week: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center', fontFamily: fonts.uiBold, fontSize: 15, paddingVertical: 8 },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 6, paddingHorizontal: 1, borderRadius: 16, margin: 1.5, minHeight: 92, minWidth: minTouch * 0.9, gap: 1 },
  zmanRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
