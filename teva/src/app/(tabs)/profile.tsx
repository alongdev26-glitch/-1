import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { BottomSheet } from '../../components/BottomSheet';
import { Button, Card, Chip, Icon, Muted, T, type IconName } from '../../components/ui';
import { WheelPicker } from '../../components/WheelPicker';
import { useAuth } from '../../lib/auth';
import { resolveCity } from '../../lib/cities';
import { HDate } from '@hebcal/core';
import { gematria } from '../../lib/hebrew';
import { hebrewMonthName, PARASHIYOT } from '../../lib/leyning';
import { NUSACHOT, ROLES, TRADITIONS, TRIBES, usePrefs, type Tradition } from '../../lib/prefs';
import { countRecordings } from '../../lib/recordings';
import { fonts, minTouch, radius } from '../../lib/theme';

export default function ProfileScreen() {
  const { colors: c, prefs, setPref } = usePrefs();
  const { user, profile, canSignIn, signIn, signOut, updateProfile } = useAuth();
  const [picker, setPicker] = useState(false);
  const [draft, setDraft] = useState<Tradition>(prefs.tradition);
  const trad = TRADITIONS.find((t) => t.id === prefs.tradition)!;

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
    });
    if (!res.canceled && res.assets[0]) updateProfile({ photoURL: res.assets[0].uri }).catch(() => {});
  };

  const [edit, setEdit] = useState<EditKind | null>(null);
  const [recCount, setRecCount] = useState(0);
  useFocusEffect(
    useCallback(() => {
      countRecordings()
        .then(setRecCount)
        .catch(() => {});
    }, []),
  );

  const tribe = TRIBES.find((t) => t.id === prefs.tribe)?.label;
  const barMitzvah = PARASHIYOT.find((p) => p.name === prefs.barMitzvah)?.label;
  const joined = prefs.joinedAt ? new HDate(new Date(prefs.joinedAt)) : null;
  const ADD = 'הוספה +';

  const stats: {
    label: string;
    value: string | number;
    icon: IconName;
    edit?: EditKind;
  }[] = [
    { label: 'עדה', value: trad.community, icon: 'account-group-outline' },
    {
      label: 'נוסח',
      value: NUSACHOT.find((n) => n.id === prefs.nusach)?.label ?? trad.nusach,
      icon: 'book-open-variant',
    },
    { label: 'שבט', value: tribe ?? ADD, icon: 'crown-outline', edit: 'tribe' },
    {
      label: 'תפקיד',
      value: prefs.role ?? ADD,
      icon: 'account-tie-voice-outline',
      edit: 'role',
    },
    {
      label: 'בית כנסת',
      value: prefs.shul || ADD,
      icon: 'synagogue',
      edit: 'shul',
    },
    {
      label: 'מיקום',
      value: profile.location ?? resolveCity(prefs).label,
      icon: 'map-marker-outline',
    },
    {
      label: 'פרשת בר מצווה',
      value: barMitzvah ?? ADD,
      icon: 'star-david',
      edit: 'barMitzvah',
    },
    { label: 'הקלטות', value: recCount, icon: 'microphone-outline' },
    {
      label: 'חבר מאז',
      value: joined ? `${hebrewMonthName(joined)} ${gematria(joined.getFullYear() % 1000)}` : '—',
      icon: 'calendar-check-outline',
    },
  ];
  const badges = [prefs.role, tribe].filter(Boolean) as string[];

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
          <Pressable
            onPress={pickPhoto}
            accessibilityRole="button"
            accessibilityLabel="החלפת תמונת פרופיל"
            style={[styles.camera, { backgroundColor: c.gold }]}
          >
            <Icon name="camera" size={22} color="#FFFFFF" />
          </Pressable>
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <T style={{ fontFamily: fonts.uiBold, fontSize: 28 }} numberOfLines={2}>
            {user ? profile.displayName : prefs.name || profile.displayName}
          </T>
          {!!profile.email && <Muted numberOfLines={1}>{profile.email}</Muted>}
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 6,
              marginTop: 4,
            }}
          >
            {badges.map((b) => (
              <View key={b} style={[styles.badge, { backgroundColor: c.gold }]}>
                <Icon name="check-decagram" size={15} color={c.onGold} />
                <Text
                  style={{
                    color: c.onGold,
                    fontFamily: fonts.uiBold,
                    fontSize: 13,
                  }}
                >
                  {b}
                </Text>
              </View>
            ))}
            <View style={[styles.badge, { backgroundColor: c.goldSoft }]}>
              <Text
                style={{
                  color: c.active,
                  fontFamily: fonts.uiBold,
                  fontSize: 13,
                }}
              >
                {trad.community} · {prefs.shul || resolveCity(prefs).label}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {!user && (
        <Card style={{ gap: 10 }}>
          <T style={{ fontFamily: fonts.uiBold, fontSize: 18 }}>התחברות</T>
          <Muted>התחברות עם Google שומרת את ההעדפות וההקדשות בענן, כך שיהיו זמינות בכל מכשיר.</Muted>
          <Button title="התחברות עם Google" icon="google" onPress={signIn} disabled={!canSignIn} />
          {!canSignIn && <Muted style={{ fontSize: 12 }}>ההתחברות תופעל אחרי הגדרת Firebase (ראו README).</Muted>}
        </Card>
      )}

      <Card style={[styles.statsCard, { borderColor: c.line }]}>
        <View style={[styles.statsHead, { borderBottomColor: c.line }]}>
          <Icon name="card-account-details-outline" size={20} color={c.gold} />
          <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: 16 }}>תעודת זהות יהודית</Text>
          <View style={{ flex: 1 }} />
          <Muted style={{ fontSize: 12 }}>לחצו לעדכון</Muted>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {stats.map((st, i) => {
            const empty = st.value === ADD;
            return (
              <Pressable
                key={st.label}
                onPress={st.edit ? () => setEdit(st.edit!) : undefined}
                disabled={!st.edit}
                style={({ pressed }) => [
                  styles.stat,
                  i % 3 === 1 && {
                    borderLeftWidth: 1,
                    borderRightWidth: 1,
                    borderColor: c.line,
                  },
                  i >= 3 && { borderTopWidth: 1, borderTopColor: c.line },
                  pressed && { backgroundColor: c.goldSoft },
                ]}
                accessibilityRole={st.edit ? 'button' : undefined}
                accessibilityLabel={`${st.label}: ${empty ? 'לא הוגדר' : st.value}`}
              >
                <Icon name={st.icon} size={20} color={c.gold} />
                <Text
                  style={{
                    color: empty ? c.gold : c.text,
                    fontFamily: fonts.uiBold,
                    fontSize: empty ? 15 : 18,
                  }}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {st.value}
                </Text>
                <Text
                  style={{
                    color: c.textMuted,
                    fontFamily: fonts.ui,
                    fontSize: 12,
                  }}
                >
                  {st.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Card style={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          <View style={[styles.roundIcon, { backgroundColor: c.goldSoft }]}>
            <Icon name="book-open-page-variant" color={c.gold} size={28} />
          </View>
          <View style={{ flex: 1 }}>
            <T style={{ fontFamily: fonts.uiBold, fontSize: 20 }}>ברירת מחדל לעדה באפליקציה</T>
            <Muted>הקריאה והתפילון ייפתחו לפי הבחירה הזו.</Muted>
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
        <Row icon="shield-check-outline" label="פרטיות, תנאים ומחיקת חשבון" onPress={() => router.push('/privacy')} />
        {user && (
          <Row
            icon="logout"
            label="התנתקות"
            last
            onPress={() =>
              Alert.alert('התנתקות', 'להתנתק מהחשבון?', [
                { text: 'ביטול', style: 'cancel' },
                {
                  text: 'התנתקות',
                  style: 'destructive',
                  onPress: () => signOut(),
                },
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
            <Text
              style={{
                color: c.gold,
                fontFamily: fonts.uiMedium,
                fontSize: 17,
              }}
            >
              שמירה
            </Text>
          </Pressable>
        </View>
        <WheelPicker items={TRADITIONS.map((t) => ({ id: t.id, label: t.label }))} value={draft} onChange={setDraft} />
      </BottomSheet>

      <EditSheet kind={edit} onClose={() => setEdit(null)} />
    </ScrollView>
  );
}

function Row({ icon, label, onPress, last }: { icon: IconName; label: string; onPress: () => void; last?: boolean }) {
  const c = usePrefs().colors;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.row,
        !last && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: c.line,
        },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Icon name={icon} color={c.gold} />
      <T style={{ flex: 1, fontFamily: fonts.uiMedium, fontSize: 17 }}>{label}</T>
      <Icon name="chevron-left" color={c.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: 6 },
  avatar: {
    width: 136,
    height: 136,
    borderRadius: 68,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  camera: {
    position: 'absolute',
    bottom: 0,
    start: 0,
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsCard: { paddingHorizontal: 0, paddingVertical: 0, overflow: 'hidden' },
  statsHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  stat: {
    width: '33.33%',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
    gap: 2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.card,
    paddingHorizontal: 14,
    minHeight: 52,
    fontFamily: fonts.ui,
    fontSize: 17,
    textAlign: 'right',
  },
  roundIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 58 },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
});

type EditKind = 'tribe' | 'role' | 'shul' | 'barMitzvah';

const EDIT_TITLE: Record<EditKind, string> = {
  tribe: 'שבט',
  role: 'תפקיד בבית הכנסת',
  shul: 'בית הכנסת שלי',
  barMitzvah: 'פרשת בר המצווה',
};

/** Edits one profile detail. */
function EditSheet({ kind, onClose }: { kind: EditKind | null; onClose: () => void }) {
  const { colors: c, prefs, setPref } = usePrefs();
  const [shul, setShul] = useState(prefs.shul);
  const [bm, setBm] = useState(prefs.barMitzvah ?? PARASHIYOT[0].name);
  return (
    <BottomSheet visible={kind !== null} onClose={onClose} label={kind ? EDIT_TITLE[kind] : ''}>
      {kind && (
        <View style={{ paddingHorizontal: 20, paddingBottom: 20, gap: 14 }}>
          <T
            style={{
              fontFamily: fonts.uiBold,
              fontSize: 19,
              textAlign: 'center',
            }}
          >
            {EDIT_TITLE[kind]}
          </T>
          {kind === 'tribe' && (
            <View style={styles.chips}>
              {TRIBES.map((t) => (
                <Chip
                  key={t.id}
                  label={t.label}
                  selected={prefs.tribe === t.id}
                  onPress={() => {
                    setPref('tribe', t.id);
                    onClose();
                  }}
                />
              ))}
            </View>
          )}
          {kind === 'role' && (
            <View style={styles.chips}>
              {ROLES.map((r) => (
                <Chip
                  key={r}
                  label={r}
                  selected={prefs.role === r}
                  onPress={() => {
                    setPref('role', r);
                    onClose();
                  }}
                />
              ))}
            </View>
          )}
          {kind === 'shul' && (
            <>
              <TextInput
                value={shul}
                onChangeText={setShul}
                placeholder="למשל: בית כנסת אוהל משה"
                placeholderTextColor={c.textMuted}
                autoFocus
                maxLength={40}
                style={[styles.input, { color: c.text, borderColor: c.line, backgroundColor: c.bg }]}
                onSubmitEditing={() => {
                  setPref('shul', shul.trim());
                  onClose();
                }}
              />
              <Button
                title="שמירה"
                variant="gold"
                onPress={() => {
                  setPref('shul', shul.trim());
                  onClose();
                }}
              />
            </>
          )}
          {kind === 'barMitzvah' && (
            <>
              <WheelPicker items={PARASHIYOT.map((p) => ({ id: p.name, label: p.label }))} value={bm} onChange={setBm} />
              <Button
                title="שמירה"
                variant="gold"
                onPress={() => {
                  setPref('barMitzvah', bm);
                  onClose();
                }}
              />
            </>
          )}
          {(kind === 'tribe' ? prefs.tribe : kind === 'role' ? prefs.role : kind === 'shul' ? prefs.shul : prefs.barMitzvah) && (
            <Pressable
              onPress={() => {
                if (kind === 'tribe') setPref('tribe', null);
                if (kind === 'role') setPref('role', null);
                if (kind === 'shul') setPref('shul', '');
                if (kind === 'barMitzvah') setPref('barMitzvah', null);
                onClose();
              }}
              style={{
                alignSelf: 'center',
                minHeight: 40,
                justifyContent: 'center',
              }}
              accessibilityRole="button"
            >
              <Text
                style={{
                  color: c.danger,
                  fontFamily: fonts.uiMedium,
                  fontSize: 14,
                }}
              >
                הסרת הפרט
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </BottomSheet>
  );
}
