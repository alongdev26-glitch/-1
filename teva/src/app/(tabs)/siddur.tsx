import { HDate } from '@hebcal/core';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { BottomSheet } from '../../components/BottomSheet';
import { FontSizeControl } from '../../components/FontSizeControl';
import { usePinchZoom } from '../../lib/pinch';
import { H1, Icon, Muted, SectionTitle, T, type IconName } from '../../components/ui';
import { loadPrayer, PRAYERS, SIDDUR_NAME, type LoadedPrayer, type Prayer } from '../../data/prayers';
import { displayText } from '../../lib/hebrew';
import { hebrewDateLong } from '../../lib/leyning';
import { todaysStudy } from '../../lib/learning';
import { activeOccasions, OCCASION_LABEL, type Occasion } from '../../lib/occasions';
import { NUSACHOT, usePrefs, type Tradition } from '../../lib/prefs';
import { fonts, radius } from '../../lib/theme';
import { TextSkeleton } from '../../components/Loader';

export default function SiddurScreen() {
  const { colors: c, prefs } = usePrefs();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Prayer | null>(null);
  const today = useMemo(() => hebrewDateLong(new HDate()), []);
  const firstStudy = useMemo(() => todaysStudy()[0], []);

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

        {!query && (
          <Pressable
            onPress={() => router.navigate('/learning')}
            accessibilityRole="button"
            accessibilityLabel="לימוד יומי"
            style={({ pressed }) => [styles.study, { backgroundColor: c.goldSoft, borderColor: c.line, opacity: pressed ? 0.75 : 1 }]}
          >
            <Icon name="school-outline" size={30} color={c.gold} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: 18, textAlign: 'right' }}>לימוד יומי</Text>
              <Text style={{ color: c.textMuted, fontFamily: fonts.ui, fontSize: 14, textAlign: 'right' }}>
                {firstStudy ? `${firstStudy.title}: ${firstStudy.label}` : 'תהילים, תנ״ך, משנה, הלכה ודף יומי'}
              </Text>
            </View>
            <Icon name="chevron-left" size={24} color={c.textMuted} />
          </Pressable>
        )}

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

type Group = { name: string; sections: { sub: string; paras: LoadedPrayer['sections'][number]['paras'] }[] };

/** Sections grouped by their top-level part ("עמידה · רפאנו" → part "עמידה", sub-heading "רפאנו"). */
function groupSections(sections: LoadedPrayer['sections']): Group[] {
  const groups: Group[] = [];
  for (const s of sections) {
    const [name, ...rest] = s.title.split(' · ');
    const last = groups[groups.length - 1];
    if (!last || (name && name !== last.name)) groups.push({ name: name ?? '', sections: [] });
    groups[groups.length - 1].sections.push({ sub: rest.join(' · '), paras: s.paras });
  }
  return groups;
}

type Para = LoadedPrayer['sections'][number]['paras'][number];
type FoldItem = Para | { fold: Occasion; today: boolean; label: string; cue: Para | null; paras: Para[] };

/** A short cue like "בחנוכה אומרים:" names its group; a longer note stays inside it. */
const cueLabel = (p: Para) => (p.n && p.t.length <= 60 ? p.t.replace(/[:.\s]+$/, '') : null);

/**
 * Everything said only on some days (Chanukah, Rosh Chodesh, Shabbat…) becomes one row that opens and
 * closes. Today's start open, the rest start closed.
 */
function foldParas(paras: Para[], today: Set<Occasion>): FoldItem[] {
  const out: FoldItem[] = [];
  for (const p of paras) {
    const o = p.o as Occasion | undefined;
    if (o === 'law') continue; // "if you forgot…" rulings: left out of the prayer view
    if (!o) {
      out.push(p);
      continue;
    }
    const last = out[out.length - 1];
    if (last && 'fold' in last && last.fold === o) {
      last.paras.push(p);
      continue;
    }
    const cue = cueLabel(p);
    out.push({ fold: o, today: today.has(o), label: cue ?? OCCASION_LABEL[o], cue: cue ? p : null, paras: cue ? [] : [p] });
  }
  // A cue with nothing after it ("בראש חודש אומרים כאן הלל") is just an instruction: show it as one.
  return out.map((it) => ('fold' in it && !it.paras.length && it.cue ? it.cue : it));
}

function PrayerText({ prayer, nusach }: { prayer: Prayer; nusach: Tradition }) {
  const { colors: c, prefs } = usePrefs();
  const pinch = usePinchZoom();
  const scroll = useRef<ScrollViewInstance>(null);
  const offsets = useRef<number[]>([]);
  // Where the text starts and how tall the pinned contents bar is, so a jump lands just below the bar.
  const layout = useRef({ top: 0, bar: 0 });
  const [showSize, setShowSize] = useState(false);
  // Additions for other days start folded, today's start open; a tap flips either.
  const today = useMemo(() => activeOccasions(), []);
  const [flipped, setFlipped] = useState<Set<string>>(() => new Set());
  const toggle = (id: string) =>
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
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
  const groups = useMemo(() => groupSections(current?.sections ?? []), [current]);
  const toc = groups.map((g, i) => ({ name: g.name, i })).filter((g) => g.name);
  const textStyle = { fontFamily: fonts.text, fontSize: size, lineHeight: Math.round(size * 1.9), color: c.text };

  return (
    <ScrollView
      ref={scroll}
      style={pinch.style}
      contentContainerStyle={{ paddingBottom: 48 }}
      scrollEnabled={!pinch.pinching}
      stickyHeaderIndices={toc.length > 1 ? [1] : undefined}
      {...pinch.handlers}
    >
      <View style={styles.head}>
        <View style={{ flex: 1 }}>
          <T style={{ fontFamily: fonts.uiBold, fontSize: 24, textAlign: 'right' }}>{prayer.title}</T>
          <Muted style={{ fontSize: 13, textAlign: 'right' }}>
            נוסח {nusachLabel}
            {current?.substituted ? ` · ${SIDDUR_NAME[current.source]}` : ''}
          </Muted>
        </View>
        <Pressable
          onPress={() => setShowSize((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel="גודל הטקסט"
          accessibilityState={{ expanded: showSize }}
          style={[styles.sizeBtn, { borderColor: c.line, backgroundColor: showSize ? c.goldSoft : c.card }]}
        >
          <Icon name="format-size" size={20} color={c.text} />
          <Text style={{ color: c.text, fontFamily: fonts.uiMedium, fontSize: 14 }}>גודל</Text>
        </Pressable>
      </View>

      {toc.length > 1 ? (
        <View style={[styles.tocBar, { backgroundColor: c.bg, borderColor: c.line }]} onLayout={(e) => (layout.current.bar = e.nativeEvent.layout.height)}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tocRow}>
            {toc.map((g) => (
              <Pressable
                key={g.i}
                onPress={() =>
                  scroll.current?.scrollTo({
                    y: Math.max(0, layout.current.top + (offsets.current[g.i] ?? 0) + 30 - layout.current.bar - 12),
                    animated: true,
                  })
                }
                accessibilityRole="button"
                style={[styles.tocChip, { borderColor: c.line, backgroundColor: c.card }]}
              >
                <Text style={{ color: c.text, fontFamily: fonts.uiMedium, fontSize: 14 }}>{g.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : (
        <View />
      )}

      <View style={{ paddingHorizontal: 22 }} onLayout={(e) => (layout.current.top = e.nativeEvent.layout.y)}>
        {showSize && (
          <View style={{ flexDirection: 'row', marginTop: 10 }}>
            <FontSizeControl />
          </View>
        )}

        {current === undefined && <TextSkeleton lines={12} lineHeight={28} label="פותחים את התפילה…" style={{ marginTop: 14 }} />}
        {current === null && <Muted style={{ textAlign: 'center', marginTop: 20 }}>לא הצלחנו לטעון את התפילה.</Muted>}

        {groups.map((g, gi) => (
          <View key={gi} onLayout={(e) => (offsets.current[gi] = e.nativeEvent.layout.y)}>
            {!!g.name && toc.length > 1 && (
              <View style={styles.divider} accessibilityRole="header">
                <View style={[styles.rule, { backgroundColor: c.gold }]} />
                <Text style={[styles.groupTitle, { color: c.gold }]}>{g.name}</Text>
                <View style={[styles.rule, { backgroundColor: c.gold }]} />
              </View>
            )}
            {g.sections.map((s, si) => (
              <View key={si} style={{ marginTop: si === 0 && toc.length > 1 ? 4 : 14 }}>
                {!!s.sub && <Text style={[styles.sub, { color: c.textMuted }]}>{s.sub}</Text>}
                {foldParas(s.paras, today).map((item, k) => {
                  const para = (p: Para, key: number | string) =>
                    p.n ? (
                      <View key={key} style={[styles.note, { backgroundColor: c.goldSoft, borderColor: c.gold }]}>
                        <Text style={[styles.noteText, { color: c.textMuted }]}>{p.t}</Text>
                      </View>
                    ) : (
                      <Text key={key} style={[textStyle, styles.para]}>
                        {displayText(p.t, prefs)}
                      </Text>
                    );
                  if (!('fold' in item)) return para(item, k);
                  const id = `${gi}.${si}.${k}`;
                  const isOpen = item.today !== flipped.has(id);
                  const tint = item.today ? c.gold : c.textMuted;
                  return (
                    <View key={k} style={{ marginVertical: 4 }}>
                      <Pressable
                        onPress={() => toggle(id)}
                        accessibilityRole="button"
                        accessibilityState={{ expanded: isOpen }}
                        accessibilityLabel={`${item.label}${item.today ? ', נאמר היום' : ''}${isOpen ? ', הסתרה' : ', הצגה'}`}
                        hitSlop={6}
                        style={styles.foldRow}
                      >
                        <Icon name={isOpen ? 'chevron-down' : 'chevron-left'} size={20} color={tint} />
                        <Text style={{ color: tint, fontFamily: fonts.uiBold, fontSize: 15, flexShrink: 1, textAlign: 'right' }}>{item.label}</Text>
                        {item.today && (
                          <View style={[styles.todayTag, { backgroundColor: c.goldSoft }]}>
                            <Text style={{ color: c.gold, fontFamily: fonts.uiBold, fontSize: 11 }}>היום</Text>
                          </View>
                        )}
                        <View style={[styles.foldRule, { backgroundColor: tint }]} />
                      </Pressable>
                      {isOpen && <View style={[styles.extra, { borderColor: item.today ? c.gold : c.line }]}>{item.paras.map((p, j) => para(p, j))}</View>}
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        ))}
        {!!current?.sections.length && <Muted style={{ textAlign: 'center', fontSize: 12, marginTop: 28 }}>מקור הנוסח: ספריא · {SIDDUR_NAME[current.source]}</Muted>}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 20, paddingHorizontal: 18,
    minHeight: 60, borderRadius: radius.card + 6, borderWidth: 1,
  },
  searchInput: { flex: 1, fontFamily: fonts.ui, fontSize: 17, textAlign: 'right', writingDirection: 'rtl', minHeight: 44 },
  study: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16, padding: 16, borderRadius: radius.card + 2, borderWidth: 1 },
  row3: { flexDirection: 'row', gap: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tileBig: { flex: 1, minHeight: 120, borderRadius: radius.card + 2, borderWidth: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  tile: {
    width: '48%', flexGrow: 1, minHeight: 104, borderRadius: radius.card + 2, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center', gap: 10, padding: 10,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 22, paddingBottom: 10 },
  sizeBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: radius.chip, paddingHorizontal: 12, minHeight: 40 },
  tocBar: { borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 8 },
  tocRow: { gap: 8, paddingHorizontal: 22 },
  tocChip: { borderWidth: 1, borderRadius: radius.chip, paddingHorizontal: 14, minHeight: 36, justifyContent: 'center' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 30, marginBottom: 10 },
  rule: { flex: 1, height: 1, opacity: 0.45 },
  groupTitle: { fontFamily: fonts.scriptureBold, fontSize: 22 },
  sub: { fontFamily: fonts.uiMedium, fontSize: 13, marginBottom: 4, textAlign: 'right' },
  foldRow: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40 },
  foldRule: { flex: 1, height: 1, opacity: 0.3, marginRight: 4 },
  todayTag: { borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
  extra: { borderRightWidth: 2, paddingRight: 12, marginTop: 2 },
  para: { textAlign: 'justify', writingDirection: 'rtl', marginBottom: 8 },
  note: { borderRightWidth: 3, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, marginVertical: 6 },
  noteText: { fontFamily: fonts.ui, fontSize: 13, lineHeight: 20, textAlign: 'right' },
});
