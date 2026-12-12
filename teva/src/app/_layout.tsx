import '../lib/rtl';
import { FrankRuhlLibre_400Regular, FrankRuhlLibre_700Bold } from '@expo-google-fonts/frank-ruhl-libre';
import { Heebo_400Regular, Heebo_500Medium, Heebo_700Bold, Heebo_800ExtraBold } from '@expo-google-fonts/heebo';
import { NotoSerifHebrew_500Medium, NotoSerifHebrew_700Bold } from '@expo-google-fonts/noto-serif-hebrew';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DrawerProvider } from '../components/Drawer';
import { Onboarding } from '../components/Onboarding';
import { AuthProvider } from '../lib/auth';
import { LocationProvider } from '../lib/location';
import { PrefsProvider, usePrefs } from '../lib/prefs';
import { ReadingProvider } from '../lib/reading';
import { AudioProvider } from '../lib/audio';
import { CloudSync } from '../components/CloudSync';
import { RecordingSheet } from '../components/RecordingSheet';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Shell() {
  const { colors, isDark, ready, prefs } = usePrefs();
  const [fontsLoaded] = useFonts({
    FrankRuhlLibre_400Regular,
    FrankRuhlLibre_700Bold,
    Heebo_400Regular,
    Heebo_500Medium,
    Heebo_700Bold,
    Heebo_800ExtraBold,
    NotoSerifHebrew_500Medium,
    NotoSerifHebrew_700Bold,
  });
  const loaded = fontsLoaded && ready;

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
    // Web: fade out the boot screen that +html.tsx paints before the app's JS has loaded.
    if (loaded && typeof document !== 'undefined') {
      const boot = document.getElementById('boot');
      if (boot) {
        boot.classList.add('gone');
        setTimeout(() => boot.remove(), 400);
      }
    }
  }, [loaded]);

  if (!loaded) return null;
  if (!prefs.onboarded) {
    return (
      <>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Onboarding />
      </>
    );
  }
  return (
    <AuthProvider>
      <LocationProvider>
        <ReadingProvider>
          <AudioProvider>
            <DrawerProvider>
              <StatusBar style={isDark ? 'light' : 'dark'} />
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: colors.bg },
                }}
              />
              <RecordingSheet />
              <CloudSync />
            </DrawerProvider>
          </AudioProvider>
        </ReadingProvider>
      </LocationProvider>
    </AuthProvider>
  );
}

/** react-native-web resolves start/end and row direction from a `dir` prop on an ancestor View. */
function WebRtl({ children }: { children: ReactNode }) {
  if (Platform.OS !== 'web') return <>{children}</>;
  const props = { dir: 'rtl', style: { flex: 1 } } as object;
  return <View {...props}>{children}</View>;
}

export default function RootLayout() {
  return (
    <WebRtl>
      <SafeAreaProvider>
        <PrefsProvider>
          <Shell />
        </PrefsProvider>
      </SafeAreaProvider>
    </WebRtl>
  );
}
