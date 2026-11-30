import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { usePrefs } from '../lib/prefs';
import { formatTime } from '../lib/timing';
import { fonts, radius } from '../lib/theme';
import { Icon } from './ui';

type Props = {
  title: string;
  subtitle: string;
  playing: boolean;
  enabled: boolean;
  currentTime: number;
  duration: number;
  onToggle: () => void;
  onSeek: (seconds: number) => void;
  onPressInfo?: () => void;
};

/** Dark rounded player: gold round play button, title, subtitle and a seekable progress bar. */
export function Player({ title, subtitle, playing, enabled, currentTime, duration, onToggle, onSeek, onPressInfo }: Props) {
  const { colors: c } = usePrefs();
  const [trackWidth, setTrackWidth] = useState(1);
  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  return (
    <View style={[styles.wrap, { backgroundColor: c.player }]}>
      <View style={styles.row}>
        <Pressable
          onPress={onToggle}
          disabled={!enabled}
          accessibilityRole="button"
          accessibilityLabel={playing ? 'השהיה' : 'השמעה'}
          accessibilityState={{ disabled: !enabled }}
          style={[styles.play, { backgroundColor: c.gold, opacity: enabled ? 1 : 0.5 }]}
        >
          <Icon name={playing ? 'pause' : 'play'} size={34} color="#FFFFFF" />
        </Pressable>
        <Pressable style={{ flex: 1 }} onPress={onPressInfo} accessibilityRole="button" accessibilityHint="בחירת הקלטה או העלאת הקלטה חדשה">
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
        </Pressable>
        <Icon name="waveform" size={30} color={c.gold} />
      </View>
      {enabled && (
        <View style={styles.progressRow}>
          <Text style={styles.time}>{formatTime(currentTime)}</Text>
          <Pressable
            style={styles.trackHit}
            onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
            onPress={(e) => {
              // The bar fills from the right (RTL), so measure from the right edge.
              const fromRight = 1 - e.nativeEvent.locationX / trackWidth;
              onSeek(Math.max(0, Math.min(1, fromRight)) * duration);
            }}
            accessibilityRole="adjustable"
            accessibilityLabel="מיקום בהקלטה"
            accessibilityValue={{ min: 0, max: Math.round(duration), now: Math.round(currentTime) }}
          >
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: c.gold }]} />
            </View>
          </Pressable>
          <Text style={styles.time}>{formatTime(duration)}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: radius.card + 6, paddingVertical: 14, paddingHorizontal: 16, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  play: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  title: { color: '#FFFFFF', fontFamily: fonts.uiBold, fontSize: 19, textAlign: 'right' },
  subtitle: { color: '#BDB4A3', fontFamily: fonts.ui, fontSize: 14, textAlign: 'right' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  time: { color: '#BDB4A3', fontFamily: fonts.ui, fontSize: 12, minWidth: 34, textAlign: 'center' },
  trackHit: { flex: 1, height: 28, justifyContent: 'center' },
  track: { height: 5, borderRadius: 3, backgroundColor: '#4A4337', overflow: 'hidden', flexDirection: 'row' },
  fill: { height: 5, borderRadius: 3 },
});
