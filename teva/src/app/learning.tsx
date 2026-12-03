import { HDate } from '@hebcal/core';
import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ExplainSheet } from '../components/ExplainSheet';
import { ScreenFrame } from '../components/ScreenFrame';
import { Icon, Muted } from '../components/ui';
import { displayText, hebrewNumeralLetters } from '../lib/hebrew';
import { todaysStudy, type Study } from '../lib/learning';
import { hebrewDateLong } from '../lib/leyning';
import { usePrefs } from '../lib/prefs';
import { getText, type Verse } from '../lib/sefaria';
import { fonts, radius } from '../lib/theme';
import { TextSkeleton } from '../components/Loader';

export default function LearningScreen() {
  const study = useMemo(() => todaysStudy(), []);
  const today = useMemo(() => hebrewDateLong(new HDate()), []);
  const [open, setOpen] = useState<string | null>(study[0]?.id ?? null);

  return (
    <ScreenFrame title="לימוד יומי">
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12, paddingBottom: 40 }}>
        <Muted style={{ textAlign: 'center', marginBottom: 4 }}>{today}</Muted>
        {study.map((s) => (
          <StudyCard key={s.id} study={s} open={open === s.id} onToggle={() => setOpen(open === s.id ? null : s.id)} />
        ))}
        <Muted style={{ textAlign: 'center', fontSize: 12, marginTop: 8 }}>
          לוחות הלימוד לפי Hebcal · הטקסטים מתוך ספריא · לחיצה ארוכה על פסוק מסבירה אותו
        </Muted>
      </ScrollView>
    </ScreenFrame>
  );
}

function StudyCard({ study, open, onToggle }: { study: Study; open: boolean; onToggle: () => void }) {
  const { colors: c, prefs } = usePrefs();
  const [loaded, setLoaded] = useState<{ id: string; verses: Verse[] | null } | null>(null);
  const [explainAt, setExplainAt] = useState<number | null>(null);
  const canRead = !!study.ranges?.length;

  useEffect(() => {
    if (!open || !study.ranges || loaded?.id === study.id) return;
    let alive = true;
    Promise.all(study.ranges.map((r) => getText(r)))
      .then((res) => alive && setLoaded({ id: study.id, verses: res.flatMap((x) => x.verses) }))
      .catch(() => alive && setLoaded({ id: study.id, verses: null }));
    return () => {
      alive = false;
    };
  }, [open, study, loaded?.id]);

  const verses = loaded?.id === study.id ? loaded.verses : undefined;
  const size = Math.round(prefs.fontSize * 0.8);

  return (
    <View style={[styles.card, { backgroundColor: c.card, borderColor: open ? c.gold : c.line }]}>
      <Pressable
        onPress={canRead ? onToggle : () => study.url && Linking.openURL(study.url)}
        accessibilityRole="button"
        accessibilityState={canRead ? { expanded: open } : undefined}
        accessibilityLabel={`${study.title}: ${study.label}`}
        style={styles.head}
      >
        <View style={[styles.iconBox, { backgroundColor: c.goldSoft }]}>
          <Icon name={study.icon} size={22} color={c.gold} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: 17, textAlign: 'right' }}>{study.title}</Text>
          <Text style={{ color: c.textMuted, fontFamily: fonts.ui, fontSize: 15, textAlign: 'right' }}>{study.label}</Text>
        </View>
        <Icon name={canRead ? (open ? 'chevron-up' : 'chevron-down') : 'open-in-new'} size={22} color={c.textMuted} />
      </Pressable>

      {open && canRead && (
        <View style={{ marginTop: 12 }}>
          {verses === undefined && <TextSkeleton lines={6} lineHeight={26} label="טוענים את הלימוד…" />}
          {verses === null && <Muted style={{ textAlign: 'center' }}>לא הצלחנו לטעון את הטקסט. בדקו את החיבור לרשת.</Muted>}
          {verses?.map((v, i) => {
            const chapterStart = i === 0 || verses[i - 1].chapter !== v.chapter;
            return (
              <View key={`${v.chapter}:${v.verse}`}>
                {chapterStart && study.verses && verses.some((x) => x.chapter !== verses[0].chapter) && (
                  <Text style={[styles.chapter, { color: c.gold }]}>פרק {hebrewNumeralLetters(v.chapter)}</Text>
                )}
                <Pressable onLongPress={study.verses ? () => setExplainAt(i) : undefined} delayLongPress={450} disabled={!study.verses}>
                <Text
                  style={{ fontFamily: fonts.text, fontSize: size, lineHeight: Math.round(size * 1.9), color: c.text, textAlign: 'justify', writingDirection: 'rtl', marginBottom: 4 }}
                >
                  <Text style={{ color: c.gold, fontFamily: fonts.uiMedium, fontSize: Math.round(size * 0.6) }}>{`(${hebrewNumeralLetters(v.verse)}) `}</Text>
                  {displayText(v.text, { nikud: true, taamim: false })}
                </Text>
                </Pressable>
              </View>
            );
          })}
          {!!study.url && (
            <Pressable onPress={() => Linking.openURL(study.url!)} accessibilityRole="link" style={[styles.link, { borderColor: c.line }]}>
              <Icon name="open-in-new" size={16} color={c.textMuted} />
              <Text style={{ color: c.textMuted, fontFamily: fonts.uiMedium, fontSize: 14 }}>עם תרגום ופירושים בספריא</Text>
            </Pressable>
          )}
        </View>
      )}
      {study.verses && verses && (
        <ExplainSheet verses={verses} index={explainAt} onIndex={setExplainAt} onClose={() => setExplainAt(null)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.card, padding: 14 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  chapter: { fontFamily: fonts.uiBold, fontSize: 15, textAlign: 'center', marginTop: 10, marginBottom: 4 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center', borderWidth: 1, borderRadius: radius.chip, paddingHorizontal: 14, minHeight: 38, marginTop: 10 },
});
