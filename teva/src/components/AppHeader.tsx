import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePrefs } from '../lib/prefs';
import { fonts } from '../lib/theme';
import { useDrawer } from './Drawer';
import { IconButton } from './ui';

/** Menu on the right (start), title in the middle, night-mode toggle on the left (end). */
export function AppHeader({ title }: { title: string }) {
  const { colors: c, isDark, toggleDark } = usePrefs();
  const { open } = useDrawer();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 4, backgroundColor: c.bg, borderBottomColor: c.line }]}>
      <IconButton name="menu" label="פתיחת תפריט" onPress={open} size={30} />
      <Text accessibilityRole="header" style={[styles.title, { color: c.text }]} numberOfLines={1}>
        {title}
      </Text>
      <IconButton
        name={isDark ? 'white-balance-sunny' : 'weather-night'}
        label={isDark ? 'מעבר למצב יום' : 'מעבר למצב לילה'}
        onPress={toggleDark}
        color={c.gold}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  title: { flex: 1, textAlign: 'center', fontFamily: fonts.uiBold, fontSize: 22 },
});
