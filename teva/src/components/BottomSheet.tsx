import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Modal, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '../lib/prefs';
import { radius } from '../lib/theme';

export function BottomSheet({
  visible, onClose, children, maxHeightRatio = 0.85, label,
}: { visible: boolean; onClose: () => void; children: ReactNode; maxHeightRatio?: number; label: string }) {
  const c = useColors();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [y] = useState(() => new Animated.Value(height));

  useEffect(() => {
    if (visible) Animated.spring(y, { toValue: 0, useNativeDriver: true, damping: 22, stiffness: 220 }).start();
    else y.setValue(height);
  }, [visible, height, y]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="סגירה" accessibilityRole="button" />
      <Animated.View
        accessibilityViewIsModal
        accessibilityLabel={label}
        style={[
          styles.sheet,
          {
            backgroundColor: c.card,
            maxHeight: height * maxHeightRatio,
            paddingBottom: Math.max(insets.bottom, 16),
            transform: [{ translateY: y }],
          },
        ]}
      >
        <View style={[styles.grabber, { backgroundColor: c.line }]} />
        {children}
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20,16,10,0.45)' },
  sheet: {
    position: 'absolute',
    start: 0,
    end: 0,
    bottom: 0,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingTop: 10,
  },
  grabber: { alignSelf: 'center', width: 52, height: 5, borderRadius: 3, marginBottom: 8 },
});
