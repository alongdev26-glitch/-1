import { Tabs } from 'expo-router/js-tabs';
import { AppHeader } from '../../components/AppHeader';
import { TabBar } from '../../components/TabBar';
import { usePrefs } from '../../lib/prefs';

const TITLES: Record<string, string> = {
  index: 'קריאה בתורה',
  siddur: 'תפילון',
  compass: 'מצפן תפילה',
  route: 'הדרך לכותל',
  calendar: 'לוח שנה וזמנים',
  profile: 'הפרופיל שלי',
};

export default function TabsLayout() {
  const { colors } = usePrefs();
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={({ route }) => ({
        header: () => <AppHeader title={TITLES[route.name] ?? ''} />,
        sceneStyle: { backgroundColor: colors.bg },
      })}
    >
      <Tabs.Screen name="siddur" />
      <Tabs.Screen name="compass" />
      <Tabs.Screen name="index" />
      <Tabs.Screen name="route" />
      <Tabs.Screen name="calendar" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
