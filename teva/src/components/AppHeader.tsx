import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNotices } from '../lib/notices';
import { usePrefs } from '../lib/prefs';
import { fonts } from '../lib/theme';
import { useDrawer } from './Drawer';
import { IconButton } from './ui';

/** Menu on the right (start), title in the middle, notifications and night mode on the left (end). */
export function AppHeader({ title }: { title: string }) {
  const { colors: c, isDark, toggleDark } = usePrefs();
  const { open } = useDrawer();
  const insets = useSafeAreaInsets();
  const { unread } = useNotices();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 4, backgroundColor: c.bg, borderBottomColor: c.line }]}>
      <IconButton name="menu" label="פתיחת תפריט" onPress={open} size={30} />
      <Text accessibilityRole="header" style={[styles.title, { color: c.text }]} numberOfLines={1}>
        {title}
      </Text>
      <View>
        <IconButton
          name={unread ? 'bell-badge-outline' : 'bell-outline'}
          label={unread ? `הודעות, ${unread} חדשות` : 'הודעות'}
          onPress={() => router.push('/notices')}
          color={c.gold}
        />
        {unread > 0 && (
          <View pointerEvents="none" style={[styles.badge, { backgroundColor: c.danger, borderColor: c.bg }]}>
            <Text style={styles.badgeText}>{unread}</Text>
          </View>
        )}
      </View>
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
  badge: {
    position: 'absolute',
    top: 4,
    left: 4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: { color: '#FFFFFF', fontFamily: fonts.uiBold, fontSize: 10, lineHeight: 12 },
  title: { flex: 1, textAlign: 'center', fontFamily: fonts.uiBold, fontSize: 22 },
});
