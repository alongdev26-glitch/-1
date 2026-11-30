import { router, Stack } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePrefs } from '../lib/prefs';
import { fonts } from '../lib/theme';
import { IconButton } from './ui';

/** Header for screens pushed on top of the tabs: back arrow on the right (start), title centred. */
export function ScreenFrame({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  const { colors: c } = usePrefs();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.bar, { paddingTop: insets.top + 4, borderBottomColor: c.line }]}>
        <IconButton name="arrow-right" label="חזרה" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        <Text accessibilityRole="header" style={[styles.title, { color: c.text }]} numberOfLines={1}>{title}</Text>
        <View style={{ minWidth: 44, alignItems: 'center' }}>{action}</View>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  title: { flex: 1, textAlign: 'center', fontFamily: fonts.uiBold, fontSize: 22 },
});
