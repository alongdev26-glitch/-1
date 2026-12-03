import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useColors } from '../lib/prefs';
import { fonts } from '../lib/theme';

/** One looping 0→1 driver shared by everything a loader animates. */
function useLoop(duration: number) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [v, duration]);
  return v;
}

/** Three gold dots that rise in turn. */
export function Dots({ size = 9 }: { size?: number }) {
  const c = useColors();
  const t = useLoop(1100);
  return (
    <View style={{ flexDirection: 'row', gap: size * 0.7, height: size * 2.4, alignItems: 'flex-end' }}>
      {[0, 1, 2].map((i) => {
        const s = i / 3;
        const up = t.interpolate({
          inputRange: [0, s, s + 0.17, s + 0.34, 1],
          outputRange: [0, 0, -size, 0, 0],
          extrapolate: 'clamp',
        });
        const op = t.interpolate({ inputRange: [0, s, s + 0.17, s + 0.34, 1], outputRange: [0.35, 0.35, 1, 0.35, 0.35], extrapolate: 'clamp' });
        return (
          <Animated.View
            key={i}
            style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.gold, opacity: op, transform: [{ translateY: up }] }}
          />
        );
      })}
    </View>
  );
}

/** Dots with a short line of text under them, e.g. "טוענים את הפרשה…". */
export function Loader({ label, style }: { label?: string; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return (
    <View style={[styles.box, style]} accessibilityRole="progressbar" accessibilityLabel={label ?? 'טוען'} accessibilityLiveRegion="polite">
      <Dots />
      {!!label && <Text style={{ color: c.textMuted, fontFamily: fonts.uiMedium, fontSize: 15 }}>{label}</Text>}
    </View>
  );
}

const WIDTHS = [1, 0.92, 0.97, 0.7, 1, 0.88, 0.95, 0.6, 0.98, 0.84, 0.93, 0.5];

/** Pulsing placeholder lines in the shape of a paragraph of text, with a label on top. */
export function TextSkeleton({ lines = 8, label, lineHeight = 22, style }: { lines?: number; label?: string; lineHeight?: number; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  const t = useLoop(1400);
  const opacity = t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.45, 1, 0.45] });
  return (
    <View style={[{ gap: lineHeight * 0.55, paddingVertical: 12 }, style]} accessibilityRole="progressbar" accessibilityLabel={label ?? 'טוען'}>
      {!!label && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <Dots size={7} />
          <Text style={{ color: c.textMuted, fontFamily: fonts.uiMedium, fontSize: 14 }}>{label}</Text>
        </View>
      )}
      {Array.from({ length: lines }, (_, i) => (
        <Animated.View
          key={i}
          style={{
            height: lineHeight * 0.55,
            borderRadius: lineHeight,
            width: `${WIDTHS[i % WIDTHS.length] * 100}%`,
            alignSelf: 'flex-start',
            backgroundColor: c.goldSoft,
            opacity,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 22 },
});
