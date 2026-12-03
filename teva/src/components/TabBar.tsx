import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "../lib/prefs";
import { fonts } from "../lib/theme";
import { Icon, type IconName } from "./ui";
import { MiniPlayer } from "./RecordingSheet";

const TABS: Record<string, { label: string; icon: IconName }> = {
  index: { label: "קריאה", icon: "book-open-page-variant" },
  siddur: { label: "תפילון", icon: "book-open-variant" },
  compass: { label: "מצפן", icon: "compass-outline" },
  route: { label: "לכותל", icon: "map-marker-path" },
  calendar: { label: "לוח", icon: "calendar-month" },
  profile: { label: "פרופיל", icon: "account" },
};

export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View>
      <MiniPlayer />
      <View
        accessibilityRole="tablist"
        style={[
          styles.bar,
          {
            backgroundColor: c.card,
            borderTopColor: c.line,
            paddingBottom: Math.max(insets.bottom, 8),
          },
        ]}
      >
        {state.routes.map((route, i) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = state.index === i;
          const color = focused ? c.gold : c.textMuted;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={tab.label}
              onPress={() => {
                if (!focused) navigateToTab(route.key);
              }}
              style={styles.tab}
            >
              <View
                style={[
                  styles.pill,
                  focused && { backgroundColor: c.goldSoft },
                ]}
              >
                <Icon name={tab.icon} size={24} color={color} />
              </View>
              <Text
                style={{
                  color,
                  fontFamily: focused ? fonts.uiBold : fonts.uiMedium,
                  fontSize: 12,
                }}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 6,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 54,
    gap: 2,
  },
  pill: { paddingHorizontal: 16, paddingVertical: 3, borderRadius: 14 },
});
