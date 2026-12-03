import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COMMENTATORS, commentOn, type Commentator } from '../lib/commentary';
import { displayText, formatRefHe, type RefRange } from '../lib/hebrew';
import { usePrefs } from '../lib/prefs';
import { getBundledText } from '../lib/sefaria';
import { fonts, radius } from '../lib/theme';
import { Card, Icon, Muted, T } from './ui';
import { TextSkeleton } from './Loader';

type State = { key: string; verse: number; verseText: string; comments: string[] } | { key: string; error: true };

/**
 * A word of Torah for the week: a classic commentator on the opening verse of the parasha. If the
 * chosen commentator has nothing on that verse, the next verses are tried.
 */
export function DvarTorah({ first, parasha }: { first: RefRange; parasha: string }) {
  const { colors: c, prefs } = usePrefs();
  const [who, setWho] = useState<Commentator>(COMMENTATORS[0]);
  const [state, setState] = useState<State | null>(null);
  const [chapter, startVerse] = first.b.split(':').map(Number);
  const key = `${who.id}|${first.k}|${first.b}`;

  useEffect(() => {
    const ctrl = new AbortController();
    (async () => {
      try {
        for (let v = startVerse; v < startVerse + 4; v++) {
          const comments = await commentOn(who, first.k, chapter, v, ctrl.signal);
          if (comments.length) {
            const verses = await getBundledText({ k: first.k, b: `${chapter}:${v}`, e: `${chapter}:${v}` }).catch(() => null);
            if (!ctrl.signal.aborted) setState({ key, verse: v, verseText: verses?.[0]?.text ?? '', comments });
            return;
          }
        }
        if (!ctrl.signal.aborted) setState({ key, verse: startVerse, verseText: '', comments: [] });
      } catch {
        if (!ctrl.signal.aborted) setState({ key, error: true });
      }
    })();
    return () => ctrl.abort();
    // key covers commentator and passage
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const current = state?.key === key ? state : null;
  const size = Math.round(prefs.fontSize * 0.62);

  return (
    <Card style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Icon name="book-open-variant" color={c.gold} />
        <T style={{ fontFamily: fonts.uiBold, fontSize: 20, flex: 1 }}>דבר תורה לפרשת {parasha}</T>
      </View>
      <View style={styles.chips} accessibilityRole="tablist">
        {COMMENTATORS.map((x) => (
          <Pressable
            key={x.id}
            onPress={() => setWho(x)}
            accessibilityRole="tab"
            accessibilityState={{ selected: x.id === who.id }}
            style={[styles.chip, { backgroundColor: x.id === who.id ? c.active : c.goldSoft, borderColor: x.id === who.id ? c.active : c.line }]}
          >
            <Text style={{ color: x.id === who.id ? '#FFFFFF' : c.text, fontFamily: fonts.uiBold, fontSize: 14 }}>{x.label}</Text>
          </Pressable>
        ))}
      </View>

      {!current && <TextSkeleton lines={4} label="טוענים את הפירוש…" />}
      {current && 'error' in current && (
        <Muted style={{ textAlign: 'center' }}>לא הצלחנו לטעון את הפירוש. בדקו את החיבור לרשת; פירוש שנטען פעם אחת נשמר במכשיר.</Muted>
      )}
      {current && !('error' in current) && (
        current.comments.length === 0 ? (
          <Muted style={{ textAlign: 'center' }}>ל{who.label} אין פירוש על פתיחת הפרשה. נסו מפרש אחר.</Muted>
        ) : (
          <>
            <Text style={{ color: c.gold, fontFamily: fonts.uiBold, fontSize: 14, textAlign: 'right' }}>
              {who.label} · {formatRefHe({ k: first.k, b: `${chapter}:${current.verse}`, e: `${chapter}:${current.verse}` })}
            </Text>
            {!!current.verseText && (
              <Text style={{ color: c.text, fontFamily: fonts.textBold, fontSize: size + 2, lineHeight: (size + 2) * 1.9, textAlign: 'justify', writingDirection: 'rtl' }}>
                {displayText(current.verseText, { nikud: true, taamim: false })}
              </Text>
            )}
            <View style={[styles.rule, { backgroundColor: c.line }]} />
            {current.comments.map((t, i) => (
              <Text key={i} style={{ color: c.text, fontFamily: fonts.text, fontSize: size, lineHeight: size * 1.85, textAlign: 'justify', writingDirection: 'rtl' }}>
                {t}
              </Text>
            ))}
            <Muted style={{ fontSize: 12 }}>מקור: ספריא (Sefaria)</Muted>
          </>
        )
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderRadius: radius.chip, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center' },
  rule: { height: 1, marginVertical: 2 },
});
