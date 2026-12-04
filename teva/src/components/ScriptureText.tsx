import { memo, type ReactElement } from 'react';
import { Text } from 'react-native';
import { displayText, hebrewNumeralLetters } from '../lib/hebrew';
import { usePrefs } from '../lib/prefs';
import type { Token } from '../lib/reading';
import { fonts } from '../lib/theme';

type WordProps = {
  text: string;
  index: number;
  active: boolean;
  onPress?: (index: number) => void;
  onLongPress?: () => void;
  vi: number;
  color: string;
  activeBg: string;
  activeColor: string;
  /** Colour for the tevir mark, which otherwise looks like the hiriq dot. */
  emphasize?: string;
};

const Word = memo(function Word({ text, index, active, onPress, onLongPress, vi, color, activeBg, activeColor, emphasize }: WordProps) {
  return (
    <Text
      onPress={
        onPress
          ? (e) => {
              // A word tap jumps in the recording; don't let it also reach the text's own tap handler.
              e?.stopPropagation?.();
              onPress(index);
            }
          : undefined
      }
      onLongPress={onLongPress}
      // Web: the wrapping Pressable's long press finds the verse from this attribute (data-vi).
      {...({ dataSet: { vi: String(vi) } } as object)}
      suppressHighlighting
      style={active ? { backgroundColor: activeBg, color: activeColor, borderRadius: 8 } : { color }}
    >
      {emphasize ? withTevir(text, emphasize) : text}
    </Text>
  );
});

const TEVIR = '\u059B';
// A letter with all the vowel and cantillation marks that sit on it.
const CLUSTER = /[^\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7][\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]*/g;

/**
 * The tevir mark looks almost like the hiriq dot, so the letter carrying it is drawn in colour.
 * (Browsers ignore a colour set on a lone combining mark, so the whole letter-with-marks is coloured.)
 */
function withTevir(text: string, color: string) {
  if (!text.includes(TEVIR)) return text;
  const out: (string | ReactElement)[] = [];
  let plain = '';
  for (const m of text.match(CLUSTER) ?? [text]) {
    if (m.includes(TEVIR)) {
      if (plain) out.push(plain);
      plain = '';
      out.push(<Text key={out.length} style={{ color }}>{m}</Text>);
    } else plain += m;
  }
  if (plain) out.push(plain);
  return out;
}

/** On web, which verse a long press landed on (from the word's data-vi attribute). */
export function verseAtEvent(e: { nativeEvent?: unknown }): number | null {
  const target = (e.nativeEvent as { target?: { closest?: (sel: string) => { getAttribute: (n: string) => string | null } | null } })?.target;
  const el = typeof target?.closest === 'function' ? target.closest('[data-vi]') : null;
  const v = el?.getAttribute('data-vi');
  return v == null ? null : Number(v);
}

/**
 * Justified Torah text in Frank Ruhl Libre. Verse numbers in gold parentheses; the word being read
 * is highlighted. Words are nested <Text> so the paragraph keeps real justification and shaping.
 */
export function ScriptureText({
  tokens, activeIndex, onWordPress, onVerseLongPress, fontSize,
}: {
  tokens: Token[];
  activeIndex: number;
  onWordPress?: (index: number) => void;
  /** Long press anywhere in a verse (e.g. to explain it); gets the verse's index in the passage. */
  onVerseLongPress?: (verseIndex: number) => void;
  fontSize?: number;
}) {
  const { prefs, colors: c } = usePrefs();
  const size = fontSize ?? prefs.fontSize;
  return (
    <Text
      style={{
        fontFamily: fonts.text,
        fontSize: size,
        lineHeight: Math.round(size * (prefs.nikud ? 2.1 : 1.75)),
        textAlign: 'justify',
        writingDirection: 'rtl',
        color: c.text,
      }}
    >
      {tokens.map((t) => (
        <Text key={t.index}>
          {t.verseStart !== undefined && (
            <Text
              style={{ color: c.gold, fontFamily: fonts.uiMedium, fontSize: Math.round(size * 0.6) }}
              accessibilityLabel={`פסוק ${hebrewNumeralLetters(t.verseStart)}`}
            >
              {`(${hebrewNumeralLetters(t.verseStart)}) `}
            </Text>
          )}
          <Word
            text={displayText(t.text, prefs)}
            index={t.index}
            active={t.index === activeIndex}
            onPress={onWordPress}
            onLongPress={onVerseLongPress ? () => onVerseLongPress(t.vi) : undefined}
            vi={t.vi}
            color={c.text}
            activeBg={c.goldSoft}
            activeColor={c.active}
            emphasize={prefs.taamim ? c.danger : undefined}
          />
          {t.joined ? '' : ' '}
        </Text>
      ))}
    </Text>
  );
}
