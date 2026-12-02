import { useEffect, useState } from 'react';
import { Animated, Easing, Modal, StyleSheet, Text, View } from 'react-native';
import { usePrefs } from '../lib/prefs';
import { fonts } from '../lib/theme';
import { Icon } from './ui';

const STEPS = ['מבקשים הרשאת מיקום', 'מאתרים לווייני GPS', 'מחשבים את המיקום המדויק'];

/** Full-screen loading view while the GPS fix is taken. */
export function GpsSyncOverlay({ visible }: { visible: boolean }) {
  const { colors: c } = usePrefs();
  const [pulse] = useState(() => new Animated.Value(0));
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!visible) return;
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    loop.start();
    const timers = [setTimeout(() => setStep(1), 600), setTimeout(() => setStep(2), 1500)];
    return () => {
      loop.stop();
      timers.forEach(clearTimeout);
      setStep(0);
    };
  }, [visible, pulse]);

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={[styles.screen, { backgroundColor: c.bg }]} accessibilityLiveRegion="polite" accessibilityLabel="מסנכרנים את המיקום">
        <View style={styles.rings}>
          {[0, 0.33, 0.66].map((d) => (
            <Animated.View
              key={d}
              style={[
                styles.ring,
                {
                  borderColor: c.gold,
                  opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6 - d * 0.5, 0] }),
                  transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6 + d, 1.6 + d] }) }],
                },
              ]}
            />
          ))}
          <View style={[styles.pin, { backgroundColor: c.gold }]}>
            <Icon name="crosshairs-gps" size={44} color="#FFFFFF" />
          </View>
        </View>
        <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: 26 }}>מסנכרנים את המיקום…</Text>
        <View style={{ gap: 10, alignSelf: 'stretch', paddingHorizontal: 40 }}>
          {STEPS.map((s, i) => (
            <View key={s} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, opacity: i <= step ? 1 : 0.35 }}>
              <Icon name={i < step ? 'check-circle' : 'circle-outline'} size={22} color={c.gold} />
              <Text style={{ color: c.text, fontFamily: fonts.uiMedium, fontSize: 17 }}>{s}</Text>
            </View>
          ))}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28, padding: 24 },
  rings: { width: 180, height: 180, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 110, height: 110, borderRadius: 55, borderWidth: 3 },
  pin: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
});
