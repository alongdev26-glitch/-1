import { useEffect, useState } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAudio } from '../lib/audio';
import { pickRecording, removeRecording } from '../lib/recordings';
import { fonts } from '../lib/theme';
import { Dots } from './Loader';
import { Icon } from './ui';

const GOLD = '#D4AD5C';
const GOLD_DEEP = '#B8913F';
const NIGHT = '#1B1712';
const NIGHT_2 = '#2A231A';
const CREAM = '#F1EADB';
const MUTED = '#A79C86';

export function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Equalizer bars that dance while playing and rest low when paused. */
export function Bars({
  playing,
  count = 5,
  height = 22,
  width = 3,
  color = GOLD,
}: {
  playing: boolean;
  count?: number;
  height?: number;
  width?: number;
  color?: string;
}) {
  const [vals] = useState(() => Array.from({ length: count }, () => new Animated.Value(0.25)));
  useEffect(() => {
    if (!playing) {
      vals.forEach((v) => Animated.timing(v, { toValue: 0.22, duration: 250, useNativeDriver: true }).start());
      return;
    }
    let alive = true;
    const run = (v: Animated.Value, i: number) => {
      if (!alive) return;
      Animated.timing(v, {
        toValue: 0.3 + Math.random() * 0.7,
        duration: 180 + ((i * 53) % 160),
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }).start(() => run(v, i));
    };
    vals.forEach(run);
    return () => {
      alive = false;
    };
  }, [playing, vals]);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: width, height }}>
      {vals.map((v, i) => (
        <Animated.View key={i} style={{ width, height, borderRadius: width, backgroundColor: color, transform: [{ scaleY: v }] }} />
      ))}
    </View>
  );
}

/** A slowly turning gold medallion with a Torah scroll in the middle; it turns only while playing. */
function Medallion({ playing, size }: { playing: boolean; size: number }) {
  const [spin] = useState(() => new Animated.Value(0));
  const [glow] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!playing) return;
    const a = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 14000, easing: Easing.linear, useNativeDriver: true }));
    const b = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    spin.setValue(0);
    a.start();
    b.start();
    return () => {
      a.stop();
      b.stop();
    };
  }, [playing, spin, glow]);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const ticks = Array.from({ length: 24 }, (_, i) => i);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius: size / 2,
            backgroundColor: GOLD,
            opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.06, 0.18] }),
            transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }],
          },
        ]}
      />
      <Animated.View
        style={{
          width: size * 0.9,
          height: size * 0.9,
          borderRadius: size,
          borderWidth: 2,
          borderColor: GOLD_DEEP,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ rotate }],
        }}
      >
        {ticks.map((i) => (
          <View
            key={i}
            style={{
              position: 'absolute',
              width: 2,
              height: i % 2 ? 6 : 11,
              backgroundColor: GOLD,
              opacity: i % 2 ? 0.45 : 0.9,
              top: 6,
              transform: [{ translateY: size * 0.45 - 6 }, { rotate: `${i * 15}deg` }, { translateY: -(size * 0.45 - 6) }],
            }}
          />
        ))}
      </Animated.View>
      <View
        style={{
          position: 'absolute',
          width: size * 0.56,
          height: size * 0.56,
          borderRadius: size,
          backgroundColor: NIGHT_2,
          borderWidth: 1,
          borderColor: '#4A3E2C',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="script-text-outline" size={size * 0.24} color={GOLD} />
      </View>
    </View>
  );
}

/** The full player: opens over the screen, keeps playing after it closes. */
export function RecordingSheet() {
  const a = useAudio();
  const onReplace = async () => {
    if (!a.track) return;
    const t = a.track;
    const rec = await pickRecording(t.ref).catch(() => null);
    if (!rec) return;
    a.open({ ...t, recording: rec }, true);
    a.changed();
  };
  const onRemove = async () => {
    if (!a.track) return;
    await removeRecording(a.track.ref).catch(() => {});
    a.stop();
    a.changed();
  };
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [y] = useState(() => new Animated.Value(height));
  const [trackWidth, setTrackWidth] = useState(1);
  const [confirmFor, setConfirmFor] = useState<string | null>(null);
  const visible = a.sheetOpen && !!a.track;
  const confirmDelete = visible && confirmFor === a.track?.recording.uri;

  useEffect(() => {
    if (visible) Animated.spring(y, { toValue: 0, useNativeDriver: true, damping: 22, stiffness: 200 }).start();
    else y.setValue(height);
  }, [visible, height, y]);

  const close = () => {
    setConfirmFor(null);
    a.closeSheet();
  };
  const duration = a.status.duration || 0;
  const time = a.status.currentTime || 0;
  const progress = duration > 0 ? Math.min(1, time / duration) : 0;
  const playing = a.status.playing;
  const [main, sub] = (a.track?.title ?? '').split(' · ');

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={close} accessibilityLabel="סגירה" accessibilityRole="button" />
      <Animated.View
        accessibilityViewIsModal
        accessibilityLabel="נגן ההקלטה"
        style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 18) + 6, transform: [{ translateY: y }] }]}
      >
        <View style={styles.sheenTop} />
        <View style={styles.grabber} />

        <View style={styles.topRow}>
          <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="מזעור, ההקלטה ממשיכה" hitSlop={8} style={styles.round}>
            <Icon name="chevron-down" size={26} color={CREAM} />
          </Pressable>
          <Text style={styles.kicker}>{playing ? 'מתנגן עכשיו' : 'ההקלטה שלך'}</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={{ alignItems: 'center', marginTop: 6 }}>
          <Medallion playing={playing} size={Math.min(210, height * 0.25)} />
        </View>

        <View style={{ alignItems: 'center', gap: 4, marginTop: 14 }}>
          <Text style={styles.title} numberOfLines={1}>
            {main}
          </Text>
          {!!sub && <Text style={styles.aliyah}>{sub}</Text>}
          <Text style={styles.file} numberOfLines={1}>
            {a.track?.recording.name}
          </Text>
        </View>

        {a.ready === false ? (
          <Text style={[styles.file, { textAlign: 'center', marginVertical: 26 }]}>לא הצלחנו לפתוח את ההקלטה. נסו להעלות אותה שוב.</Text>
        ) : a.ready === null ? (
          <View style={{ alignItems: 'center', paddingVertical: 34 }}>
            <Dots />
          </View>
        ) : (
          <>
            <View style={styles.progressBox}>
              <Pressable
                style={styles.trackHit}
                onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
                onPress={(e) => {
                  // The bar fills from the right (RTL), so measure from the right edge.
                  const fromRight = 1 - e.nativeEvent.locationX / trackWidth;
                  a.seek(Math.max(0, Math.min(1, fromRight)) * duration);
                }}
                accessibilityRole="adjustable"
                accessibilityLabel="מיקום בהקלטה"
                accessibilityValue={{ min: 0, max: Math.round(duration), now: Math.round(time) }}
              >
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${progress * 100}%` }]} />
                </View>
                <View style={[styles.knob, { right: `${progress * 100}%` }]} />
              </Pressable>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={styles.time}>{formatTime(time)}</Text>
                <Text style={styles.time}>-{formatTime(Math.max(0, duration - time))}</Text>
              </View>
            </View>

            <View style={styles.controls}>
              <Pressable
                onPress={() => a.seek(time + 10)}
                accessibilityRole="button"
                accessibilityLabel="קדימה 10 שניות"
                style={styles.skip}
              >
                <Icon name="fast-forward-10" size={32} color={CREAM} />
              </Pressable>
              <Pressable
                onPress={a.toggle}
                accessibilityRole="button"
                accessibilityLabel={playing ? 'השהיה' : 'השמעה'}
                style={({ pressed }) => [styles.play, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}
              >
                <View style={styles.playInner}>
                  <Icon name={playing ? 'pause' : 'play'} size={44} color={NIGHT} />
                </View>
              </Pressable>
              <Pressable
                onPress={() => a.seek(time - 10)}
                accessibilityRole="button"
                accessibilityLabel="אחורה 10 שניות"
                style={styles.skip}
              >
                <Icon name="rewind-10" size={32} color={CREAM} />
              </Pressable>
            </View>

            <Pressable
              onPress={() => {
                a.player.seekTo(0);
                a.player.play();
              }}
              accessibilityRole="button"
              accessibilityLabel="להתחיל מההתחלה"
              style={({ pressed }) => [styles.restart, { opacity: pressed ? 0.7 : 1 }]}
            >
              <Icon name="restart" size={18} color={GOLD} />
              <Text style={styles.actionText}>מההתחלה</Text>
            </Pressable>
          </>
        )}

        <View style={styles.actions}>
          <Pressable onPress={onReplace} accessibilityRole="button" style={styles.action}>
            <Icon name="file-replace-outline" size={19} color={GOLD} />
            <Text style={styles.actionText}>החלפה</Text>
          </Pressable>
          <View style={styles.sep} />
          <Pressable
            onPress={() => (confirmDelete ? onRemove() : setConfirmFor(a.track?.recording.uri ?? null))}
            accessibilityRole="button"
            style={styles.action}
          >
            <Icon name="trash-can-outline" size={19} color="#E07A6C" />
            <Text style={[styles.actionText, { color: '#E07A6C' }]}>{confirmDelete ? 'למחוק? לחצו שוב' : 'מחיקה'}</Text>
          </Pressable>
        </View>
        <Text style={[styles.time, { textAlign: 'center', marginTop: 10 }]}>
          ההקלטה ממשיכה להתנגן גם כשסוגרים את החלון · שמורה רק במכשיר הזה
        </Text>
      </Animated.View>
    </Modal>
  );
}

/** Floating bar above the tabs while a recording is loaded and its sheet is closed. */
export function MiniPlayer() {
  const a = useAudio();
  if (!a.track || a.sheetOpen) return null;
  const duration = a.status.duration || 0;
  const progress = duration > 0 ? Math.min(1, (a.status.currentTime || 0) / duration) : 0;
  const playing = a.status.playing;
  const [main, sub] = a.track.title.split(' · ');
  return (
    <View style={styles.miniWrap} pointerEvents="box-none">
      <Pressable onPress={a.openSheet} accessibilityRole="button" accessibilityLabel={`פתיחת הנגן: ${a.track.title}`} style={styles.mini}>
        <View style={styles.miniIcon}>
          <Bars playing={playing} count={4} height={18} width={3} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.miniTitle} numberOfLines={1}>
            {main}
            {sub ? ` · ${sub}` : ''}
          </Text>
          <Text style={styles.miniSub} numberOfLines={1}>
            {playing ? 'מתנגן עכשיו' : 'מושהה'} · {formatTime(a.status.currentTime || 0)}
          </Text>
        </View>
        <Pressable
          onPress={a.toggle}
          accessibilityRole="button"
          accessibilityLabel={playing ? 'השהיה' : 'השמעה'}
          hitSlop={6}
          style={styles.miniPlay}
        >
          <Icon name={playing ? 'pause' : 'play'} size={24} color={NIGHT} />
        </Pressable>
        <Pressable onPress={a.stop} accessibilityRole="button" accessibilityLabel="עצירה וסגירת הנגן" hitSlop={6} style={styles.miniClose}>
          <Icon name="close" size={20} color={MUTED} />
        </Pressable>
        <View style={styles.miniTrack}>
          <View style={{ width: `${progress * 100}%`, height: 3, backgroundColor: GOLD, borderRadius: 2 }} />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(10, 8, 5, 0.55)' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: NIGHT,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 10,
    overflow: 'hidden',
    borderTopWidth: 1,
    borderColor: '#3B3224',
    boxShadow: '0px -10px 40px rgba(0, 0, 0, 0.45)',
  },
  sheenTop: {
    position: 'absolute',
    top: -120,
    left: '15%',
    right: '15%',
    height: 220,
    borderRadius: 200,
    backgroundColor: GOLD,
    opacity: 0.07,
  },
  grabber: { width: 44, height: 5, borderRadius: 3, backgroundColor: '#4A3E2C', alignSelf: 'center', marginBottom: 6 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  round: { width: 40, height: 40, borderRadius: 20, backgroundColor: NIGHT_2, alignItems: 'center', justifyContent: 'center' },
  kicker: { color: GOLD, fontFamily: fonts.uiBold, fontSize: 13, letterSpacing: 1 },
  title: { color: CREAM, fontFamily: fonts.scriptureBold, fontSize: 32, lineHeight: 42 },
  aliyah: { color: GOLD, fontFamily: fonts.uiBold, fontSize: 16 },
  file: { color: MUTED, fontFamily: fonts.ui, fontSize: 13 },
  progressBox: { marginTop: 22, gap: 6 },
  trackHit: { height: 26, justifyContent: 'center' },
  track: { height: 6, borderRadius: 3, backgroundColor: '#3B3224', overflow: 'hidden', flexDirection: 'row' },
  fill: { height: 6, borderRadius: 3, backgroundColor: GOLD },
  knob: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: CREAM,
    marginRight: -8,
    borderWidth: 3,
    borderColor: GOLD,
  },
  time: { color: MUTED, fontFamily: fonts.uiMedium, fontSize: 12 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 34, marginTop: 10 },
  restart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'center',
    marginTop: 12,
    minHeight: 40,
    paddingHorizontal: 18,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#4A3E2C',
  },
  skip: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  play: { width: 88, height: 88, borderRadius: 44, padding: 5, backgroundColor: 'rgba(212, 173, 92, 0.22)' },
  playInner: {
    flex: 1,
    borderRadius: 40,
    backgroundColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 8px 24px rgba(212, 173, 92, 0.35)',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 22,
    backgroundColor: NIGHT_2,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#3B3224',
  },
  action: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 50 },
  actionText: { color: GOLD, fontFamily: fonts.uiBold, fontSize: 15 },
  sep: { width: 1, height: 26, backgroundColor: '#3B3224' },
  miniWrap: { paddingHorizontal: 10, paddingBottom: 8 },
  mini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: NIGHT,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#3B3224',
    boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.28)',
    overflow: 'hidden',
  },
  miniIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: NIGHT_2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#4A3E2C',
  },
  miniTitle: { color: CREAM, fontFamily: fonts.uiBold, fontSize: 15, textAlign: 'right' },
  miniSub: { color: MUTED, fontFamily: fonts.ui, fontSize: 12, textAlign: 'right' },
  miniPlay: { width: 40, height: 40, borderRadius: 20, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center' },
  miniClose: { width: 32, height: 40, alignItems: 'center', justifyContent: 'center' },
  miniTrack: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: '#3B3224', flexDirection: 'row' },
});
