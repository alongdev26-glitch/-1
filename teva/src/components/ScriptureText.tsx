import { memo } from 'react';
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
};

const Word = memo(function Word({ text, index, active, onPress, onLongPress, vi, color, activeBg, activeColor }: WordProps) {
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
      {text}
    </Text>
  );
});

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
          />
          {t.joined ? '' : ' '}
        </Text>
      ))}
    </Text>
  );
}
