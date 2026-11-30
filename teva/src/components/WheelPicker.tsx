import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native';
import { useColors } from '../lib/prefs';
import { fonts } from '../lib/theme';

const ITEM = 58;
const VISIBLE = 5;

/** Scroll wheel. The centred row is the selection, highlighted on a light-gold pill. */
export function WheelPicker<T extends string>({
  items, value, onChange,
}: { items: { id: T; label: string }[]; value: T; onChange: (id: T) => void }) {
  const c = useColors();
  const ref = useRef<ScrollViewInstance>(null);
  const index = Math.max(0, items.findIndex((i) => i.id === value));
  const [scrollY, setScrollY] = useState(index * ITEM);

  useEffect(() => {
    const t = setTimeout(() => ref.current?.scrollTo({ y: index * ITEM, animated: false }), 0);
    return () => clearTimeout(t);
    // only on mount: later changes come from the wheel itself
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The centred row is the selection, updated while scrolling, so a confirm right after a flick
  // (where momentum-end events don't fire, as in mobile browsers) still picks what is shown.
  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    setScrollY(y);
    const i = Math.min(items.length - 1, Math.max(0, Math.round(y / ITEM)));
    if (items[i].id !== value) onChange(items[i].id);
  };

  return (
    <View style={{ height: ITEM * VISIBLE }} accessibilityRole="adjustable" testID="wheel">
      <View pointerEvents="none" style={[styles.highlight, { top: ITEM * 2, backgroundColor: c.goldSoft }]} />
      <ScrollView
        ref={ref}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM}
        decelerationRate="fast"
        scrollEventThrottle={16}
        onScroll={settle}
        onMomentumScrollEnd={settle}
        contentContainerStyle={{ paddingVertical: ITEM * 2 }}
      >
        {items.map((item, i) => {
          const dist = Math.abs(i * ITEM - scrollY) / ITEM;
          const selected = item.id === value;
          return (
            <Pressable
              key={item.id}
              onPress={() => {
                ref.current?.scrollTo({ y: i * ITEM, animated: true });
                onChange(item.id);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={item.label}
              style={styles.item}
            >
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: dist < 0.5 ? fonts.scriptureBold : fonts.scripture,
                  fontSize: dist < 0.5 ? 30 : 26 - Math.min(dist, 2) * 2,
                  color: dist < 0.5 ? c.text : c.textMuted,
                  opacity: Math.max(0.35, 1 - dist * 0.3),
                }}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  item: { height: ITEM, alignItems: 'center', justifyContent: 'center' },
  highlight: { position: 'absolute', start: 16, end: 16, height: ITEM, borderRadius: 18 },
});
