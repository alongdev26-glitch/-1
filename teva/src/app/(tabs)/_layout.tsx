import { Tabs } from 'expo-router/js-tabs';
import { AppHeader } from '../../components/AppHeader';
import { TabBar } from '../../components/TabBar';
import { usePrefs } from '../../lib/prefs';
import { useReading } from '../../lib/reading';

const TITLES: Record<string, string> = {
  index: 'קריאה בתורה',
  siddur: 'תפילון',
  compass: 'מצפן תפילה',
  calendar: 'לוח שנה וזמנים',
  profile: 'הפרופיל שלי',
};

export default function TabsLayout() {
  const { colors } = usePrefs();
  const { immersive } = useReading();
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={({ route }) => ({
        header: () => (immersive && route.name === 'index' ? null : <AppHeader title={TITLES[route.name] ?? ''} />),
        headerShown: !(immersive && route.name === 'index'),
        sceneStyle: { backgroundColor: colors.bg },
      })}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="siddur" />
      <Tabs.Screen name="compass" />
      <Tabs.Screen name="calendar" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
