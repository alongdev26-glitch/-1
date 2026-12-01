import { Pressable, StyleSheet, Text, View } from 'react-native';
import { usePrefs } from '../lib/prefs';
import { fonts } from '../lib/theme';

export const FONT_MIN = 20;
export const FONT_MAX = 44;
const STEP = 2;

type RoundProps = { label: string; glyph: string; glyphSize: number; onPress: () => void; disabled: boolean };

function Round({ label, glyph, glyphSize, onPress, disabled }: RoundProps) {
  const c = usePrefs().colors;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={6}
      style={({ pressed }) => [
        styles.round,
        { backgroundColor: pressed ? c.gold : c.goldSoft, borderColor: c.line, opacity: disabled ? 0.4 : 1 },
      ]}
    >
      {({ pressed }) => (
        <Text style={{ fontFamily: fonts.textBold, fontSize: glyphSize, lineHeight: glyphSize * 1.25, color: pressed ? c.onGold : c.active }}>{glyph}</Text>
      )}
    </Pressable>
  );
}

/** Text size stepper: small aleph to shrink, large aleph to grow, a segmented level bar between. */
export function FontSizeControl() {
  const { prefs, setPref, colors: c } = usePrefs();
  const size = prefs.fontSize;
  const set = (v: number) => setPref('fontSize', Math.max(FONT_MIN, Math.min(FONT_MAX, v)));
  const steps = (FONT_MAX - FONT_MIN) / STEP;
  const level = Math.round((size - FONT_MIN) / STEP);

  return (
    <View
      style={[styles.wrap, { backgroundColor: c.card, borderColor: c.line, boxShadow: '0px 4px 14px rgba(107, 85, 48, 0.10)' }]}
      accessibilityRole="adjustable"
      accessibilityLabel="גודל הטקסט"
      accessibilityValue={{ min: FONT_MIN, max: FONT_MAX, now: size }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => set(size + (e.nativeEvent.actionName === 'increment' ? STEP : -STEP))}
    >
      <Round label="הקטנת הטקסט" glyph="א" glyphSize={17} onPress={() => set(size - STEP)} disabled={size <= FONT_MIN} />
      <View style={styles.middle}>
        <Text style={{ color: c.textMuted, fontFamily: fonts.uiMedium, fontSize: 12 }}>גודל הטקסט</Text>
        <View style={styles.bar}>
          {Array.from({ length: steps + 1 }, (_, i) => (
            <Pressable
              key={i}
              onPress={() => set(FONT_MIN + i * STEP)}
              accessibilityElementsHidden
              importantForAccessibility="no"
              hitSlop={{ top: 12, bottom: 12 }}
              style={[styles.seg, { backgroundColor: i <= level ? c.gold : c.line, height: 6 + (i / steps) * 8 }]}
            />
          ))}
        </View>
      </View>
      <Round label="הגדלת הטקסט" glyph="א" glyphSize={28} onPress={() => set(size + STEP)} disabled={size >= FONT_MAX} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 999, padding: 6 },
  round: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  middle: { flex: 1, alignItems: 'center', gap: 6 },
  bar: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 16 },
  seg: { width: 8, borderRadius: 3 },
});
