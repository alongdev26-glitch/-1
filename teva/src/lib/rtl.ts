import { I18nManager, Platform } from 'react-native';

// Native: the expo-localization plugin (forcesRTL) makes the app RTL from launch; forceRTL is a
// fallback that applies after the next reload. Web: <html dir="rtl"> (see src/app/+html.tsx).
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

export const IS_RTL = Platform.OS === 'web' ? true : I18nManager.isRTL;

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.documentElement.dir = 'rtl';
  document.documentElement.lang = 'he';
}
