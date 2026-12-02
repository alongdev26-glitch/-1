import { HDate } from '@hebcal/core';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { BottomSheet } from '../../components/BottomSheet';
import { FontSizeControl } from '../../components/FontSizeControl';
import { usePinchZoom } from '../../lib/pinch';
import { H1, Icon, Muted, SectionTitle, T, type IconName } from '../../components/ui';
import { loadPrayer, PRAYERS, SIDDUR_NAME, type LoadedPrayer, type Prayer } from '../../data/prayers';
import { displayText } from '../../lib/hebrew';
import { hebrewDateLong } from '../../lib/leyning';
import { NUSACHOT, usePrefs, type Tradition } from '../../lib/prefs';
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
        {open && <PrayerText prayer={open} nusach={prefs.nusach} />}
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

function PrayerText({ prayer, nusach }: { prayer: Prayer; nusach: Tradition }) {
  const { colors: c, prefs } = usePrefs();
  const pinch = usePinchZoom();
  const scroll = useRef<ScrollViewInstance>(null);
  const offsets = useRef<number[]>([]);
  const [loaded, setLoaded] = useState<{ key: string; data: LoadedPrayer | null } | null>(null);
  const key = `${prayer.id}|${nusach}`;

  useEffect(() => {
    let alive = true;
    loadPrayer(prayer.id, nusach)
      .then((data) => alive && setLoaded({ key, data }))
      .catch(() => alive && setLoaded({ key, data: null }));
    return () => {
      alive = false;
    };
  }, [key, prayer.id, nusach]);

  const current = loaded?.key === key ? loaded.data : undefined;
  const size = Math.round(pinch.fontSize * 0.8);
  const nusachLabel = NUSACHOT.find((t) => t.id === nusach)?.label;
  // Table of contents: the top-level parts (before " · ") of long prayers.
  const parts = (current?.sections ?? [])
    .map((s, i) => ({ name: s.title.split(' · ')[0], i }))
    .filter((x, k, arr) => x.name && (k === 0 || arr[k - 1].name !== x.name));

  return (
    <ScrollView ref={scroll} style={pinch.style} contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 40 }} scrollEnabled={!pinch.pinching} {...pinch.handlers}>
      <T style={{ fontFamily: fonts.uiBold, fontSize: 26, textAlign: 'center' }}>{prayer.title}</T>
      <Muted style={{ textAlign: 'center', marginBottom: 12 }}>
        נוסח {nusachLabel}
        {current?.substituted ? ` · מוצג ${SIDDUR_NAME[current.source]} (נוסח בלדי מלא אינו זמין)` : ''}
      </Muted>
      <View style={{ flexDirection: 'row', marginBottom: 6 }}>
        <FontSizeControl />
      </View>
      <Muted style={{ textAlign: 'center', fontSize: 12 }}>אפשר גם לצבוט בשתי אצבעות כדי להגדיל או להקטין</Muted>

      {current === undefined && <ActivityIndicator color={c.gold} style={{ marginTop: 30 }} />}
      {current === null && <Muted style={{ textAlign: 'center', marginTop: 20 }}>לא הצלחנו לטעון את התפילה.</Muted>}

      {parts.length > 3 && (
        <View style={styles.toc} accessibilityLabel="תוכן התפילה">
          {parts.map((p) => (
            <Pressable
              key={p.i}
              onPress={() => scroll.current?.scrollTo({ y: Math.max(0, (offsets.current[p.i] ?? 0) - 8), animated: true })}
              accessibilityRole="button"
              style={[styles.tocChip, { backgroundColor: c.goldSoft, borderColor: c.line }]}
            >
              <Text style={{ color: c.text, fontFamily: fonts.uiMedium, fontSize: 14 }}>{p.name}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {current?.sections.map((s, i) => (
        <View key={i} style={{ marginTop: 16 }} onLayout={(e) => (offsets.current[i] = e.nativeEvent.layout.y)}>
          {!!s.title && <Text style={[styles.secTitle, { color: c.gold }]}>{s.title}</Text>}
          {s.paras.map((p, k) =>
            p.n ? (
              <Text key={k} style={[styles.note, { color: c.textMuted }]}>{p.t}</Text>
            ) : (
              <Text
                key={k}
                style={{ fontFamily: fonts.text, fontSize: size, lineHeight: Math.round(size * 1.95), color: c.text, textAlign: 'justify', writingDirection: 'rtl', marginBottom: 6 }}
              >
                {displayText(p.t, prefs)}
              </Text>
            ),
          )}
        </View>
      ))}
      {!!current?.sections.length && <Muted style={{ textAlign: 'center', fontSize: 12, marginTop: 24 }}>מקור הנוסח: ספריא ({SIDDUR_NAME[current.source]})</Muted>}
    </ScrollView>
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
  note: { fontFamily: fonts.ui, fontSize: 14, lineHeight: 21, marginBottom: 6, textAlign: 'right' },
  toc: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  tocChip: { borderWidth: 1, borderRadius: radius.chip, paddingHorizontal: 12, minHeight: 36, justifyContent: 'center' },
});
