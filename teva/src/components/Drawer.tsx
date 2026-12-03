import { router, type Href } from 'expo-router';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Animated, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../lib/auth';
import { resolveCity } from '../lib/cities';
import { upcomingShabbatot } from '../lib/leyning';
import { usePrefs } from '../lib/prefs';
import { IS_RTL } from '../lib/rtl';
import { fonts, minTouch } from '../lib/theme';
import { Icon, type IconName } from './ui';

const DrawerContext = createContext<{ open: () => void }>({ open: () => {} });
export const useDrawer = () => useContext(DrawerContext);

const ITEMS: { label: string; icon: IconName; href: Href }[] = [
  { label: 'לימוד וקריאה', icon: 'book-open-page-variant', href: '/' },
  { label: 'פרשת השבוע ודבר תורה', icon: 'star-david', href: '/parasha' },
  { label: 'לימוד יומי', icon: 'school-outline', href: '/learning' },
  { label: 'תפילון', icon: 'book-open-variant', href: '/siddur' },
  { label: 'מצפן תפילה', icon: 'compass', href: '/compass' },
  { label: 'הדרך לכותל', icon: 'map-marker-path', href: '/route' },
  { label: 'לוח שנה וזמנים', icon: 'calendar-month', href: '/calendar' },
  { label: 'הקדשה ושיתוף', icon: 'share-variant', href: '/dedication' },
  { label: 'פרופיל', icon: 'account', href: '/profile' },
  { label: 'פרטיות, תנאים ומחיקה', icon: 'shield-check-outline', href: '/privacy' },
];

export function DrawerProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const value = useMemo(() => ({ open: () => setVisible(true) }), []);
  return (
    <DrawerContext.Provider value={value}>
      {children}
      <DrawerPanel visible={visible} onClose={() => setVisible(false)} />
    </DrawerContext.Provider>
  );
}

function DrawerPanel({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { colors: c, prefs } = usePrefs();
  const { profile, user } = useAuth();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const panelWidth = Math.min(width * 0.84, 360);
  // The drawer lives on the start side (right in RTL); slide it off that edge when hidden.
  const hidden = IS_RTL ? panelWidth : -panelWidth;
  const [x] = useState(() => new Animated.Value(hidden));

  useEffect(() => {
    if (visible) Animated.timing(x, { toValue: 0, duration: 220, useNativeDriver: true }).start();
    else x.setValue(hidden);
  }, [visible, hidden, x]);

  const nextShabbat = useMemo(() => upcomingShabbatot(new Date(), 1, resolveCity(prefs).il)[0], [prefs]);

  const go = (href: Href) => {
    onClose();
    router.navigate(href);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel="סגירת התפריט" />
      <Animated.View
        accessibilityViewIsModal
        style={[styles.panel, { width: panelWidth, backgroundColor: c.bg, paddingTop: insets.top + 24, transform: [{ translateX: x }] }]}
      >
        <View style={styles.headerRow}>
          <View style={[styles.avatar, { borderColor: c.gold, backgroundColor: c.goldSoft }]}>
            {profile.photoURL ? (
              <Image source={{ uri: profile.photoURL }} style={styles.avatarImg} accessibilityIgnoresInvertColors />
            ) : (
              <Icon name="account" size={40} color={c.gold} />
            )}
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.name, { color: c.text }]} numberOfLines={1}>{user ? profile.displayName : prefs.name || profile.displayName}</Text>
            {!!profile.email && <Text style={[styles.email, { color: c.textMuted }]} numberOfLines={1}>{profile.email}</Text>}
          </View>
        </View>
        {nextShabbat && (
          <Pressable
            onPress={() => go('/parasha')}
            accessibilityRole="button"
            style={[styles.shabbatChip, { backgroundColor: c.goldSoft }]}
          >
            <Icon name="calendar-month" size={18} color={c.gold} />
            <Text style={{ color: c.text, fontFamily: fonts.uiMedium, fontSize: 14 }}>השבת הקרובה · {nextShabbat.parasha}</Text>
            <Icon name="chevron-left" size={18} color={c.textMuted} />
          </Pressable>
        )}
        <View style={[styles.divider, { backgroundColor: c.line }]} />
        <ScrollView contentContainerStyle={{ paddingVertical: 8 }}>
          {ITEMS.map((it) => (
            <Pressable
              key={it.label}
              onPress={() => go(it.href)}
              accessibilityRole="link"
              style={({ pressed }) => [styles.item, pressed && { backgroundColor: c.goldSoft }]}
            >
              <Icon name={it.icon} size={26} color={c.gold} />
              <Text style={[styles.itemLabel, { color: c.text }]}>{it.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={[styles.status, { backgroundColor: c.goldSoft, borderColor: c.line, marginBottom: insets.bottom + 16 }]}>
          <Text style={{ color: c.text, fontFamily: fonts.ui, fontSize: 14, textAlign: 'center' }}>
            {user ? 'החשבון מחובר. אפשר לשמור העדפות ולעקוב אחרי הקריאה.' : 'מצב אורח: ההעדפות נשמרות במכשיר בלבד.'}
          </Text>
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20,16,10,0.45)' },
  panel: { position: 'absolute', top: 0, bottom: 0, start: 0, borderTopEndRadius: 28, borderBottomEndRadius: 28 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 22 },
  avatar: { width: 76, height: 76, borderRadius: 38, borderWidth: 3, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarImg: { width: '100%', height: '100%' },
  name: { fontFamily: fonts.uiBold, fontSize: 24, textAlign: 'right' },
  email: { fontFamily: fonts.ui, fontSize: 14, textAlign: 'right' },
  shabbatChip: {
    flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start',
    marginTop: 14, marginStart: 22, paddingHorizontal: 14, minHeight: minTouch, borderRadius: 14,
  },
  divider: { height: 1, marginTop: 20 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingHorizontal: 24, minHeight: 60 },
  itemLabel: { fontFamily: fonts.uiBold, fontSize: 19 },
  status: { marginHorizontal: 18, borderRadius: 18, borderWidth: 1, padding: 14 },
});
