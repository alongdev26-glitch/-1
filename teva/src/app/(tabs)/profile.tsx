import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../../components/BottomSheet';
import { Button, Card, Icon, Muted, T, type IconName } from '../../components/ui';
import { WheelPicker } from '../../components/WheelPicker';
import { useAuth } from '../../lib/auth';
import { resolveCity } from '../../lib/cities';
import { NUSACHOT, TRADITIONS, usePrefs, type Tradition } from '../../lib/prefs';
import { fonts, minTouch, radius } from '../../lib/theme';

export default function ProfileScreen() {
  const { colors: c, prefs, setPref } = usePrefs();
  const { user, profile, canSignIn, signIn, signOut, updateProfile } = useAuth();
  const [picker, setPicker] = useState(false);
  const [draft, setDraft] = useState<Tradition>(prefs.tradition);
  const trad = TRADITIONS.find((t) => t.id === prefs.tradition)!;

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.6 });
    if (!res.canceled && res.assets[0]) updateProfile({ photoURL: res.assets[0].uri }).catch(() => {});
  };

  const stats: [string, string | number][] = [
    ['עדה', trad.community],
    ['נוסח', NUSACHOT.find((n) => n.id === prefs.nusach)?.label ?? trad.nusach],
    ['קריאות', profile.readings],
    ['הקלטות', profile.recordings],
    ['לייקים שקיבלתי', profile.likesReceived],
    ['עוקבים', profile.followers],
    ['במעקב', profile.following],
    ['מיקום', profile.location ?? resolveCity(prefs).label],
  ];

  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ padding: 18, gap: 16, paddingBottom: 40 }}>
      <View style={styles.head}>
        <View>
          <View style={[styles.avatar, { borderColor: c.gold, backgroundColor: c.goldSoft }]}>
            {profile.photoURL ? (
              <Image source={{ uri: profile.photoURL }} style={{ width: '100%', height: '100%' }} />
            ) : (
              <Icon name="book-open-variant" size={64} color={c.gold} />
            )}
          </View>
          <Pressable onPress={pickPhoto} accessibilityRole="button" accessibilityLabel="החלפת תמונת פרופיל" style={[styles.camera, { backgroundColor: c.gold }]}>
            <Icon name="camera" size={22} color="#FFFFFF" />
          </Pressable>
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <T style={{ fontFamily: fonts.uiBold, fontSize: 28 }} numberOfLines={2}>{user ? profile.displayName : prefs.name || profile.displayName}</T>
          {!!profile.email && <Muted numberOfLines={1}>{profile.email}</Muted>}
        </View>
      </View>

      {!user && (
        <Card style={{ gap: 10 }}>
          <T style={{ fontFamily: fonts.uiBold, fontSize: 18 }}>התחברות</T>
          <Muted>התחברות עם Google שומרת את ההעדפות בענן ומאפשרת להעלות הקלטות, לתת לייקים ולעקוב.</Muted>
          <Button title="התחברות עם Google" icon="google" onPress={signIn} disabled={!canSignIn} />
          {!canSignIn && <Muted style={{ fontSize: 12 }}>ההתחברות תופעל אחרי הגדרת Firebase (ראו README).</Muted>}
        </Card>
      )}

      <Card style={[styles.statsCard, { borderColor: c.line }]}>
        {stats.map(([label, value], i) => (
          <View
            key={label}
            style={[styles.stat, i % 3 === 1 && { borderLeftWidth: 1, borderRightWidth: 1, borderColor: c.line }]}
            accessible
            accessibilityLabel={`${label}: ${value}`}
          >
            <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: 19 }} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
            <Text style={{ color: c.textMuted, fontFamily: fonts.ui, fontSize: 13 }}>{label}</Text>
          </View>
        ))}
      </Card>

      <Card style={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          <View style={[styles.roundIcon, { backgroundColor: c.goldSoft }]}>
            <Icon name="book-open-page-variant" color={c.gold} size={28} />
          </View>
          <View style={{ flex: 1 }}>
            <T style={{ fontFamily: fonts.uiBold, fontSize: 20 }}>ברירת מחדל לעדה באפליקציה</T>
            <Muted>הקריאה, התפילון והעלאת ההקלטות ייפתחו לפי הבחירה הזו.</Muted>
          </View>
        </View>
        <Pressable
          onPress={() => {
            setDraft(prefs.tradition);
            setPicker(true);
          }}
          accessibilityRole="button"
          accessibilityLabel={`עדה מועדפת: ${trad.label}`}
          style={[styles.select, { borderColor: c.line, backgroundColor: c.bg }]}
        >
          <View style={[styles.roundIcon, { backgroundColor: c.goldSoft, width: 52, height: 52 }]}>
            <Icon name="account-group" color={c.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Muted style={{ fontSize: 13 }}>עדה מועדפת</Muted>
            <T style={{ fontFamily: fonts.uiBold, fontSize: 20 }}>{trad.label}</T>
          </View>
          <Icon name="chevron-down" color={c.textMuted} />
        </Pressable>
      </Card>

      <Card style={{ paddingVertical: 4 }}>
        <Row icon="tune-variant" label="עריכת ההגדרות (השאלון)" onPress={() => setPref('onboarded', false)} />
        <Row icon="hand-heart" label="הקדשה ושיתוף" onPress={() => router.push('/dedication')} />
        <Row icon="waveform" label="ההקלטות שלי" onPress={() => router.push('/recordings')} />
        <Row icon="shield-check-outline" label="פרטיות, תנאים ומחיקת חשבון" onPress={() => router.push('/privacy')} />
        {user && (
          <Row
            icon="logout"
            label="התנתקות"
            last
            onPress={() =>
              Alert.alert('התנתקות', 'להתנתק מהחשבון?', [
                { text: 'ביטול', style: 'cancel' },
                { text: 'התנתקות', style: 'destructive', onPress: () => signOut() },
              ])
            }
          />
        )}
      </Card>

      <BottomSheet visible={picker} onClose={() => setPicker(false)} label="בחירת עדה">
        <View style={styles.sheetHeader}>
          <T style={{ fontFamily: fonts.uiMedium, fontSize: 17 }}>בחירת עדה</T>
          <Pressable
            onPress={() => {
              setPref('tradition', draft);
              setPicker(false);
            }}
            style={{ minHeight: minTouch, justifyContent: 'center' }}
            accessibilityRole="button"
          >
            <Text style={{ color: c.gold, fontFamily: fonts.uiMedium, fontSize: 17 }}>שמירה</Text>
          </Pressable>
        </View>
        <WheelPicker items={TRADITIONS.map((t) => ({ id: t.id, label: t.label }))} value={draft} onChange={setDraft} />
      </BottomSheet>
    </ScrollView>
  );
}

function Row({ icon, label, onPress, last }: { icon: IconName; label: string; onPress: () => void; last?: boolean }) {
  const c = usePrefs().colors;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.line }, pressed && { opacity: 0.6 }]}
    >
      <Icon name={icon} color={c.gold} />
      <T style={{ flex: 1, fontFamily: fonts.uiMedium, fontSize: 17 }}>{label}</T>
      <Icon name="chevron-left" color={c.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: 6 },
  avatar: { width: 136, height: 136, borderRadius: 68, borderWidth: 4, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  camera: { position: 'absolute', bottom: 0, start: 0, width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  statsCard: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 0, paddingVertical: 8 },
  stat: { width: '33.33%', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 4, gap: 2 },
  roundIcon: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  select: { flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderRadius: radius.card, padding: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 58 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 8 },
});
