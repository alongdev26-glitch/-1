import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { ScreenFrame } from '../components/ScreenFrame';
import { Button, Card, Icon, Muted, T } from '../components/ui';
import { useAuth } from '../lib/auth';
import { usePrefs } from '../lib/prefs';
import { fonts } from '../lib/theme';

const CONTACT = process.env.EXPO_PUBLIC_CONTACT_EMAIL;

const SECTIONS: { title: string; body: string }[] = [
  {
    title: 'השירות ויצירת קשר',
    body:
      'אפליקציית בעל קורא מספקת כלים לקריאה בתורה, תפילה, לוח שנה וכיוון לכותל. לפניות בנושא פרטיות, עיון במידע, תיקון, הסרה או תלונה: ' +
      (CONTACT ?? 'כתובת הפנייה תפורסם כאן לפני העלאת האפליקציה לחנויות.'),
  },
  {
    title: 'חשבון ופרופיל',
    body:
      'בהתחברות נשמרים מזהה חשבון, דוא״ל ופרטים שספק ההתחברות (Google) מוסר. פרטים שתבחרו להוסיף כוללים שם תצוגה, תמונה, ' +
      'עדה, נוסח ומיקום כללי (עיר). העדפות דתיות עשויות להעיד על אמונה; אין חובה למסור אותן. אין לפרסם מידע אישי של אדם אחר ללא רשותו.',
  },
  {
    title: 'תוכן ופעילות',
    body:
      'השירות שומר את ההקדשות שיצרתם. אם התחברתם, הן נשמרות בחשבון שלכם ואינן גלויות למשתמשים אחרים.',
  },
  {
    title: 'מידע שנשמר במכשיר',
    body:
      'השם, העדה, הנוסח, המיקום, גודל הגופן ומצב לילה נשמרים במכשיר. גם טקסטים שנטענו נשמרים במכשיר כדי שיעבדו בלי חיבור לרשת. ' +
      'המיקום משמש לחישוב הכיוון והמרחק לכותל במכשיר. כדי להציג את הדרך לכותל, נקודת המוצא נשלחת לשירות המסלולים הציבורי OSRM, והמפה נטענת מ-OpenStreetMap.',
  },
  {
    title: 'מקורות',
    body:
      'טקסט התורה, הנביאים, התהלים ומגילת אסתר כלול באפליקציה: Original work of the Open Scriptures Hebrew Bible ' +
      'available at https://github.com/openscriptures/morphhb (CC BY 4.0), על פי כתב יד לנינגרד (WLC). ' +
      'נוסחי התפילה המלאים לקוחים מהספרייה הציבורית של ספריא (סידור אשכנז, ספרד ועדות המזרח). קטעים אחרים נטענים מ-Sefaria. התאריכים העבריים, הפרשות, החגים וזמני היום מחושבים בספריית Hebcal. ' +
      'זמני היום מוצגים לנוחות בלבד; יש לבדוק מול לוח מקומי לפני הסתמכות הלכתית.',
  },
  {
    title: 'מחיקת חשבון',
    body: 'מחיקת החשבון מסירה את הפרופיל. אפשר גם לבקש מחיקה מלאה של כל התוכן בפנייה אלינו.',
  },
];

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
