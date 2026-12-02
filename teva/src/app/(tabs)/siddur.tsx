import { HDate } from '@hebcal/core';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { BottomSheet } from '../../components/BottomSheet';
import { FontSizeControl } from '../../components/FontSizeControl';
import { usePinchZoom } from '../../lib/pinch';
import { H1, Icon, Muted, SectionTitle, T, type IconName } from '../../components/ui';
import { PRAYERS, prayerSections, type Prayer, type Section } from '../../data/prayers';
import { resolveCity } from '../../lib/cities';
import { displayText } from '../../lib/hebrew';
import { hebrewDateLong } from '../../lib/leyning';
import { NUSACHOT, TRADITIONS, usePrefs } from '../../lib/prefs';
import { seasonFor } from '../../lib/season';
import { getText } from '../../lib/sefaria';
import { fonts, radius } from '../../lib/theme';

export default function SiddurScreen() {
  const { colors: c, prefs } = usePrefs();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Prayer | null>(null);
  const today = useMemo(() => hebrewDateLong(new HDate()), []);

  const query = q.trim();
  const match = (p: Prayer) => !query || p.title.includes(query) || p.keywords.includes(query);
  const daily = PRAYERS.filter((p) => p.daily && match(p));
  const more = PRAYERS.filter((p) => !p.daily && match(p));

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <H1 style={{ fontSize: 34, lineHeight: 44 }}>מה תרצו לקרוא?</H1>
        <Muted style={{ marginTop: 4 }}>{today}</Muted>

        <View style={[styles.search, { backgroundColor: c.card, borderColor: c.line }]}>
          <Icon name="magnify" size={26} color={c.text} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="חיפוש תפילה, ברכה או מילים בתפילה…"
            placeholderTextColor={c.textMuted}
            style={[styles.searchInput, { color: c.text }]}
            accessibilityLabel="חיפוש תפילה"
            returnKeyType="search"
          />
        </View>

        {daily.length > 0 && <SectionTitle>תפילות היום</SectionTitle>}
        <View style={styles.row3}>
          {daily.map((p) => (
            <Tile key={p.id} prayer={p} onPress={() => setOpen(p)} big />
          ))}
        </View>

        {more.length > 0 && <SectionTitle>ברכות ותפילות נוספות</SectionTitle>}
        <View style={styles.grid}>
          {more.map((p) => (
            <Tile key={p.id} prayer={p} onPress={() => setOpen(p)} />
          ))}
        </View>
        {daily.length + more.length === 0 && <Muted style={{ marginTop: 24, textAlign: 'center' }}>לא נמצאו תפילות מתאימות</Muted>}
      </ScrollView>

      <BottomSheet visible={!!open} onClose={() => setOpen(null)} maxHeightRatio={0.92} label={open?.title ?? ''}>
        {open && <PrayerText prayer={open} tradition={prefs.nusach} il={resolveCity(prefs).il} />}
      </BottomSheet>
    </View>
  );
}

function Tile({ prayer, onPress, big }: { prayer: Prayer; onPress: () => void; big?: boolean }) {
  const c = usePrefs().colors;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={prayer.title}
      style={({ pressed }) => [
        big ? styles.tileBig : styles.tile,
        { backgroundColor: c.card, borderColor: c.line, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Icon name={prayer.icon as IconName} size={big ? 36 : 30} color={c.text} />
      <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: big ? 20 : 17, textAlign: 'center' }}>{prayer.title}</Text>
    </Pressable>
  );
}

function PrayerText({ prayer, tradition, il }: { prayer: Prayer; tradition: typeof TRADITIONS[number]['id']; il: boolean }) {
  const { colors: c } = usePrefs();
  const sections = useMemo(() => prayerSections(prayer.id, tradition, seasonFor(new Date(), il)), [prayer.id, tradition, il]);
  const nusach = NUSACHOT.find((t) => t.id === tradition)?.label;
  const pinch = usePinchZoom();
  return (
    <ScrollView style={pinch.style} contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 32 }} scrollEnabled={!pinch.pinching} {...pinch.handlers}>
      <T style={{ fontFamily: fonts.uiBold, fontSize: 26, textAlign: 'center' }}>{prayer.title}</T>
      <Muted style={{ textAlign: 'center', marginBottom: 12 }}>נוסח {nusach}{prayer.daily ? ' · נוסח מקוצר ליחיד' : ''}</Muted>
      <View style={{ flexDirection: 'row', marginBottom: 6 }}>
        <FontSizeControl />
      </View>
      <Muted style={{ textAlign: 'center', fontSize: 12 }}>אפשר גם לצבוט בשתי אצבעות כדי להגדיל או להקטין</Muted>
      {sections.map((s, i) => (
        <SectionView key={i} section={s} fontSize={pinch.fontSize} color={c.text} gold={c.gold} />
      ))}
    </ScrollView>
  );
}

function SectionView({ section, fontSize, color, gold }: { section: Section; fontSize: number; color: string; gold: string }) {
  const { prefs, colors: c } = usePrefs();
  const [refText, setRefText] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!section.refs) return;
    let alive = true;
    Promise.all(section.refs.map((r) => getText(r)))
      .then((res) => alive && setRefText(res.flatMap((r) => r.verses.map((v) => v.text)).join(' ')))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [section.refs]);

  const body = section.text ?? refText;
  const size = Math.round(fontSize * 0.8);
  return (
    <View style={{ marginTop: 14 }}>
      {section.title && <Text style={[styles.secTitle, { color: gold }]}>{section.title}</Text>}
      {section.note && <Text style={[styles.note, { color: c.textMuted }]}>{section.note}</Text>}
      {body ? (
        <Text style={{ fontFamily: fonts.text, fontSize: size, lineHeight: Math.round(size * 1.95), color, textAlign: 'justify', writingDirection: 'rtl' }}>
          {displayText(body, prefs)}
        </Text>
      ) : failed ? (
        <Muted>לא הצלחנו לטעון את הקטע. בדקו את החיבור לרשת.</Muted>
      ) : (
        <ActivityIndicator color={gold} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 20, paddingHorizontal: 18,
    minHeight: 60, borderRadius: radius.card + 6, borderWidth: 1,
  },
  searchInput: { flex: 1, fontFamily: fonts.ui, fontSize: 17, textAlign: 'right', writingDirection: 'rtl', minHeight: 44 },
  row3: { flexDirection: 'row', gap: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tileBig: { flex: 1, minHeight: 120, borderRadius: radius.card + 2, borderWidth: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  tile: {
    width: '48%', flexGrow: 1, minHeight: 104, borderRadius: radius.card + 2, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center', gap: 10, padding: 10,
  },
  secTitle: { fontFamily: fonts.uiBold, fontSize: 16, marginBottom: 4, textAlign: 'right' },
  note: { fontFamily: fonts.ui, fontSize: 13, marginBottom: 4, textAlign: 'right' },
});
