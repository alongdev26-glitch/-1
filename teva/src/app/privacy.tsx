import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { ScreenFrame } from '../components/ScreenFrame';
import { Button, Card, Icon, Muted, T } from '../components/ui';
import { useAuth } from '../lib/auth';
import { usePrefs } from '../lib/prefs';
import { SECTIONS } from '../lib/privacyText';
import { fonts } from '../lib/theme';

export default function PrivacyScreen() {
  const { colors: c } = usePrefs();
  const { user, signOut, deleteAccount } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const confirmDelete = () =>
    Alert.alert('מחיקת חשבון', 'למחוק את החשבון לצמיתות? אי אפשר לבטל את הפעולה.', [
      { text: 'ביטול', style: 'cancel' },
      {
        text: 'מחיקה',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteAccount();
            router.replace('/');
          } catch {
            setError('לצורך מחיקה צריך להתחבר מחדש ואז לנסות שוב.');
          }
        },
      },
    ]);

  const clearLocal = () =>
    Alert.alert('ניקוי נתונים מהמכשיר', 'למחוק את ההעדפות, ההקדשה והטקסטים השמורים?', [
      { text: 'ביטול', style: 'cancel' },
      { text: 'ניקוי', style: 'destructive', onPress: () => AsyncStorage.clear().catch(() => {}) },
    ]);

  return (
    <ScreenFrame title="מדיניות פרטיות" action={<Icon name="file-document-outline" color={c.text} />}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 14, paddingBottom: 40 }}>
        <Card style={{ backgroundColor: c.goldSoft, alignItems: 'center', gap: 10 }}>
          <Icon name="shield-check-outline" size={44} color={c.gold} />
          <T style={{ fontFamily: fonts.uiBold, fontSize: 20, textAlign: 'center' }}>
            כאן מוסבר איזה מידע אפליקציית בעל קורא משתמשת בו, מה מוצג לאחרים ואיך שולטים במידע.
          </T>
        </Card>
        {SECTIONS.map((s) => (
          <Card key={s.title} style={{ gap: 8 }}>
            <T style={{ fontFamily: fonts.uiBold, fontSize: 22, color: c.gold }}>{s.title}</T>
            <T style={{ fontSize: 17, lineHeight: 28 }}>{s.body}</T>
          </Card>
        ))}
        <View style={{ gap: 10, marginTop: 6 }}>
          {user && <Button title="התנתקות" icon="logout" variant="ghost" onPress={() => signOut()} />}
          {user && <Button title="מחיקת חשבון" icon="delete-outline" variant="danger" onPress={confirmDelete} />}
          <Button title="ניקוי נתונים מהמכשיר" icon="delete-outline" variant="danger" onPress={clearLocal} />
          {error && <Muted style={{ color: c.danger, textAlign: 'center' }}>{error}</Muted>}
        </View>
      </ScrollView>
    </ScreenFrame>
  );
}
