import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { explainVerse } from '../data/explain';
import { commentOn, COMMENTATORS } from '../lib/commentary';
import { displayText, formatRefHe } from '../lib/hebrew';
import { usePrefs } from '../lib/prefs';
import type { Verse } from '../lib/sefaria';
import { fonts, radius } from '../lib/theme';
import { BottomSheet } from './BottomSheet';
import { Icon, Muted } from './ui';

/** "במילים שלנו": a short plain-Hebrew explanation of a verse, with the previous/next verse a tap away. */
export function ExplainSheet({ verses, index, onIndex, onClose }: { verses: Verse[]; index: number | null; onIndex: (i: number) => void; onClose: () => void }) {
  const { colors: c, prefs } = usePrefs();
  const v = index === null ? undefined : verses[index];
  const key = v ? `${v.book}|${v.chapter}|${v.verse}` : '';
  const [loaded, setLoaded] = useState<{ key: string; text: string | null } | null>(null);
  // Rashi on the verse (from Sefaria): shown where there is no plain explanation yet, or on request.
  const [rashi, setRashi] = useState<{ key: string; parts: string[] | null } | null>(null);
  const [rashiFor, setRashiFor] = useState('');

  useEffect(() => {
    if (!v) return;
    let alive = true;
    explainVerse(v.book, v.chapter, v.verse)
      .then((text) => alive && setLoaded({ key, text }))
      .catch(() => alive && setLoaded({ key, text: null }));
    return () => {
      alive = false;
    };
  }, [key, v]);

  const text = loaded?.key === key ? loaded.text : undefined;
  const wantRashi = !!v?.book && (text === null || rashiFor === key);

  useEffect(() => {
    if (!wantRashi || !v?.book || rashi?.key === key) return;
    let alive = true;
    commentOn(COMMENTATORS[0], v.book, v.chapter, v.verse)
      .then((parts) => alive && setRashi({ key, parts }))
      .catch(() => alive && setRashi({ key, parts: null }));
    return () => {
      alive = false;
    };
  }, [wantRashi, key, v, rashi?.key]);

  const rashiParts = rashi?.key === key ? rashi.parts : undefined;
  const ref = v?.book ? formatRefHe({ k: v.book, b: `${v.chapter}:${v.verse}`, e: `${v.chapter}:${v.verse}` }) : '';
  const nav = (dir: 1 | -1, icon: 'chevron-right' | 'chevron-left', label: string) => {
    const to = (index ?? 0) + dir;
    const ok = to >= 0 && to < verses.length;
    return (
      <Pressable
        onPress={() => ok && onIndex(to)}
        disabled={!ok}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={[styles.nav, { borderColor: c.line, opacity: ok ? 1 : 0.35 }]}
      >
        {dir === -1 && <Icon name={icon} size={20} color={c.text} />}
        <Text style={{ color: c.text, fontFamily: fonts.uiMedium, fontSize: 14 }}>{label}</Text>
        {dir === 1 && <Icon name={icon} size={20} color={c.text} />}
      </Pressable>
    );
  };

  return (
    <BottomSheet visible={!!v} onClose={onClose} label="הסבר הפסוק" maxHeightRatio={0.8}>
      {v && (
        <View style={{ paddingHorizontal: 22, paddingBottom: 24 }}>
          <View style={styles.head}>
            <Icon name="lightbulb-on-outline" size={22} color={c.gold} />
            <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: 20 }}>{text ? 'במילים שלנו' : 'הסבר הפסוק'}</Text>
            <View style={{ flex: 1 }} />
            <Muted style={{ fontSize: 14 }}>{ref}</Muted>
          </View>
          <Text style={[styles.verse, { color: c.text, backgroundColor: c.goldSoft, borderColor: c.line }]}>
            {displayText(v.text, { nikud: true, taamim: prefs.taamim })}
          </Text>
          {text === undefined && <ActivityIndicator color={c.gold} style={{ marginVertical: 20 }} />}
          {!!text && (
            <Text style={[styles.explain, { color: c.text }]} accessibilityLiveRegion="polite">
              {text}
            </Text>
          )}
          {!!text && !wantRashi && !!v.book && (
            <Pressable onPress={() => setRashiFor(key)} accessibilityRole="button" style={[styles.more, { borderColor: c.line }]}>
              <Icon name="book-open-variant" size={16} color={c.textMuted} />
              <Text style={{ color: c.textMuted, fontFamily: fonts.uiMedium, fontSize: 14 }}>{'גם פירוש רש"י'}</Text>
            </Pressable>
          )}
          {wantRashi && (
            <View style={{ marginTop: 16 }}>
              <Text style={{ color: c.gold, fontFamily: fonts.uiBold, fontSize: 15, textAlign: 'right' }}>{'פירוש רש"י'}</Text>
              {rashiParts === undefined && <ActivityIndicator color={c.gold} style={{ marginVertical: 14 }} />}
              {rashiParts === null && <Muted style={{ marginTop: 6 }}>לא הצלחנו לטעון את פירוש רש״י. בדקו את החיבור לרשת.</Muted>}
              {rashiParts?.length === 0 && <Muted style={{ marginTop: 6 }}>{'אין לרש"י פירוש על הפסוק הזה.'}</Muted>}
              {rashiParts?.map((p, i) => (
                <Text key={i} style={[styles.rashi, { color: c.text }]}>
                  {p}
                </Text>
              ))}
            </View>
          )}
          {text === null && !v.book && <Muted style={{ marginTop: 16 }}>אין עדיין הסבר לפסוק הזה.</Muted>}
          <View style={styles.navRow}>
            {nav(-1, 'chevron-right', 'הפסוק הקודם')}
            {nav(1, 'chevron-left', 'הפסוק הבא')}
          </View>
          <Muted style={{ fontSize: 12, textAlign: 'center', marginTop: 14 }}>
            {text
              ? 'ההסבר נכתב בעזרת בינה מלאכותית לפי הפשט ופירוש רש"י. הוא עוזר להבין, ואינו תחליף ללימוד מרב.'
              : 'פירוש רש"י מתוך ספריא.'}
          </Muted>
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  verse: {
    fontFamily: fonts.text, fontSize: 22, lineHeight: 42, textAlign: 'right', writingDirection: 'rtl',
    borderWidth: 1, borderRadius: radius.card, padding: 14,
  },
  explain: { fontFamily: fonts.ui, fontSize: 18, lineHeight: 30, textAlign: 'right', writingDirection: 'rtl', marginTop: 16 },
  rashi: { fontFamily: fonts.text, fontSize: 16, lineHeight: 28, textAlign: 'right', writingDirection: 'rtl', marginTop: 6 },
  more: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', borderWidth: 1, borderRadius: radius.chip, paddingHorizontal: 12, minHeight: 36, marginTop: 12 },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18, gap: 10 },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderRadius: radius.chip, paddingHorizontal: 14, minHeight: 44 },
});
