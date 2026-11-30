import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '../lib/prefs';
import { dedicationLines, type Dedication } from '../lib/store';
import { fonts } from '../lib/theme';
import { Candle } from './Candle';

export function DedicationFooter({ dedication, compact }: { dedication: Dedication; compact?: boolean }) {
  const c = useColors();
  const { title, name } = dedicationLines(dedication);
  return (
    <View
      accessible
      accessibilityLabel={`${title} ${name}`}
      style={[styles.wrap, { backgroundColor: compact ? c.card : 'transparent', borderColor: c.line, borderWidth: compact ? 1 : 0 }]}
    >
      <Text style={[styles.title, { color: c.gold }]}>{title}</Text>
      <View style={styles.row}>
        <Candle />
        <Text style={[styles.name, { color: c.gold }]} numberOfLines={2}>
          {name}
        </Text>
        <Candle />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 18, paddingHorizontal: 12, borderRadius: 20, gap: 4 },
  title: { fontFamily: fonts.ui, fontSize: 13, opacity: 0.85 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  name: { fontFamily: fonts.scriptureBold, fontSize: 22, textAlign: 'center', flexShrink: 1 },
});
