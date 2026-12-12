import { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { resolveCity } from '../lib/cities';
import { syncGps } from '../lib/gpsSync';
import { NUSACHOT, TRADITIONS, usePrefs, type Tradition } from '../lib/prefs';
import { fonts, minTouch, radius } from '../lib/theme';
import { Candle } from './Candle';
import { FontSizeControl } from './FontSizeControl';
import { GpsSyncOverlay } from './GpsSyncOverlay';
import { Button, Icon, Muted, T, type IconName } from './ui';

type Step = 'welcome' | 'name' | 'community' | 'nusach' | 'place' | 'display' | 'done';
const ORDER: Step[] = ['welcome', 'name', 'community', 'nusach', 'place', 'display', 'done'];

/** The rite most people of each community pray in, offered as the default. */
const SUGGESTED_NUSACH: Record<Tradition, Tradition> = { ashkenaz: 'ashkenaz', sefard: 'morocco', morocco: 'morocco', teiman: 'teiman' };

const COMMUNITY_ICONS: Record<Tradition, IconName> = {
  ashkenaz: 'book-open-variant',
  sefard: 'star-david',
  teiman: 'script-text-outline',
  morocco: 'lamp',
};

/**
 * The opening questionnaire, shown once before the app: name, community, prayer rite, place and
 * how the text looks. Every answer is stored in the preferences the rest of the app reads.
 */
export function Onboarding() {
  const { colors: c, prefs, setPref, isDark, toggleDark } = usePrefs();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<Step>('welcome');
  const [name, setName] = useState(prefs.name);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);
  const [fade] = useState(() => new Animated.Value(1));
  const idx = ORDER.indexOf(step);

  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 260, useNativeDriver: true }).start();
  }, [step, fade]);

  const go = (s: Step) => setStep(s);
  const next = () => go(ORDER[Math.min(idx + 1, ORDER.length - 1)]);
  const back = () => go(ORDER[Math.max(idx - 1, 0)]);

  const syncLocation = async () => {
    setLocating(true);
    setLocError(null);
    try {
      await syncGps(setPref);
    } catch {
      setLocError('לא הצלחנו לקבל מיקום. אשרו הרשאת מיקום והפעילו GPS, ונסו שוב.');
    } finally {
      setLocating(false);
    }
  };

  const greeting = prefs.gender === 'f' ? 'ברוכה הבאה' : 'ברוך הבא';
  const you = (m: string, f: string) => (prefs.gender === 'f' ? f : m);

  return (
    <View style={[styles.screen, { backgroundColor: c.bg, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }]}>
      {step !== 'welcome' && (
        <View style={styles.top}>
          <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="חזרה" style={styles.backBtn}>
            <Icon name="arrow-right" color={c.text} />
          </Pressable>
          <View style={styles.dots} accessibilityLabel={`שלב ${idx} מתוך ${ORDER.length - 1}`}>
            {ORDER.slice(1).map((s, i) => (
              <View key={s} style={[styles.dot, { backgroundColor: i < idx ? c.gold : c.line, width: i === idx - 1 ? 22 : 8 }]} />
            ))}
          </View>
          <View style={styles.backBtn} />
        </View>
      )}

      <Animated.View style={{ flex: 1, opacity: fade }}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          {step === 'welcome' && (
            <View style={{ alignItems: 'center', gap: 18, marginTop: 40 }}>
              <View style={[styles.logo, { borderColor: c.gold, backgroundColor: c.goldSoft, overflow: 'hidden' }]}>
                <Image source={require('../../assets/logo/logo-260.png')} style={{ width: '100%', height: '100%' }} accessibilityIgnoresInvertColors />
              </View>
              <Text style={{ color: c.text, fontFamily: fonts.scriptureBold, fontSize: 54, lineHeight: 68 }}>בעל קורא</Text>
              <T style={{ textAlign: 'center', fontSize: 19, lineHeight: 28 }}>קריאה בתורה, תפילון, מצפן לכותל ולוח שנה עברי, במקום אחד.</T>
              <View style={{ flexDirection: 'row', gap: 24, marginVertical: 8 }}>
                <Candle size={46} />
                <Candle size={46} />
              </View>
              <Muted style={{ textAlign: 'center' }}>כמה שאלות קצרות, והאפליקציה תותאם בדיוק בשבילך.</Muted>
            </View>
          )}

          {step === 'name' && (
            <View style={{ gap: 16 }}>
              <Title icon="account-heart-outline">איך לקרוא לך?</Title>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="השם שלך"
                placeholderTextColor={c.textMuted}
                autoFocus
                style={[styles.input, { borderColor: c.line, backgroundColor: c.card, color: c.text }]}
                accessibilityLabel="השם שלך"
              />
              <T style={{ fontFamily: fonts.uiBold, marginTop: 8 }}>אני…</T>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Option label="מתפלל" icon="human-male" selected={prefs.gender === 'm'} onPress={() => setPref('gender', 'm')} compact />
                <Option label="מתפללת" icon="human-female" selected={prefs.gender === 'f'} onPress={() => setPref('gender', 'f')} compact />
              </View>
              <Muted>משמש לנוסח הפנייה ולברכות כמו ״מודה / מודה אני״.</Muted>
            </View>
          )}

          {step === 'community' && (
            <View style={{ gap: 12 }}>
              <Title icon="account-group-outline">{you('לאיזו עדה אתה שייך?', 'לאיזו עדה את שייכת?')}</Title>
              <Muted>לפי העדה נקבעת מסורת הקריאה בתורה.</Muted>
              {TRADITIONS.map((t) => (
                <Option
                  key={t.id}
                  label={t.community}
                  icon={COMMUNITY_ICONS[t.id]}
                  selected={prefs.tradition === t.id}
                  onPress={() => {
                    setPref('tradition', t.id);
                    setPref('nusach', SUGGESTED_NUSACH[t.id]);
                  }}
                />
              ))}
            </View>
          )}

          {step === 'nusach' && (
            <View style={{ gap: 12 }}>
              <Title icon="book-open-variant">{you('באיזה נוסח אתה מתפלל?', 'באיזה נוסח את מתפללת?')}</Title>
              <Muted>התפילון ייפתח בנוסח הזה. סימנו לפי העדה שבחרת, ואפשר לשנות.</Muted>
              {NUSACHOT.map((n) => (
                <Option key={n.id} label={n.label} sub={n.hint} icon="format-quote-open" selected={prefs.nusach === n.id} onPress={() => setPref('nusach', n.id)} />
              ))}
            </View>
          )}

          {step === 'place' && (
            <View style={{ gap: 16 }}>
              <Title icon="map-marker-outline">{you('איפה אתה נמצא?', 'איפה את נמצאת?')}</Title>
              <Muted>המיקום המדויק משמש לזמני היום, לחגים (ארץ ישראל או חו״ל) ולכיוון לכותל.</Muted>
              <Pressable
                onPress={syncLocation}
                disabled={locating}
                accessibilityRole="button"
                accessibilityLabel="סנכרון עם GPS"
                style={({ pressed }) => [styles.gps, { backgroundColor: prefs.city === 'gps' ? c.goldSoft : c.card, borderColor: prefs.city === 'gps' ? c.gold : c.line, opacity: pressed ? 0.8 : 1 }]}
              >
                <View style={[styles.gpsIcon, { backgroundColor: c.gold }]}>
                  {locating ? <ActivityIndicator color="#FFFFFF" /> : <Icon name={prefs.city === 'gps' ? 'check-bold' : 'crosshairs-gps'} size={34} color="#FFFFFF" />}
                </View>
                <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: 22 }}>
                  {locating ? 'מאתרים…' : prefs.city === 'gps' ? 'המיקום סונכרן' : 'סנכרון עם GPS'}
                </Text>
                {prefs.city === 'gps' && prefs.gps && (
                  <Muted style={{ textAlign: 'center' }}>
                    {prefs.gps.label} · {prefs.gps.il ? 'ארץ ישראל' : 'חו״ל'}
                  </Muted>
                )}
              </Pressable>
              {locError && <Muted style={{ color: c.danger, textAlign: 'center' }}>{locError}</Muted>}
              {prefs.city !== 'gps' && <Muted style={{ textAlign: 'center', fontSize: 13 }}>אפשר להמשיך גם בלי, ולסנכרן אחר כך מהלוח או מהמצפן.</Muted>}
            </View>
          )}

          {step === 'display' && (
            <View style={{ gap: 16 }}>
              <Title icon="format-size">איך נוח לך לקרוא?</Title>
              <View style={[styles.preview, { backgroundColor: c.card, borderColor: c.line }]}>
                <Text style={{ color: c.text, fontFamily: fonts.text, fontSize: prefs.fontSize, lineHeight: prefs.fontSize * 1.8, textAlign: 'center' }}>
                  בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים
                </Text>
              </View>
              <View style={{ flexDirection: 'row' }}>
                <FontSizeControl />
              </View>
              <T style={{ fontFamily: fonts.uiBold, marginTop: 6 }}>תצוגה</T>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Option label="יום" icon="white-balance-sunny" selected={!isDark} onPress={() => isDark && toggleDark()} compact />
                <Option label="לילה" icon="weather-night" selected={isDark} onPress={() => !isDark && toggleDark()} compact />
              </View>
            </View>
          )}

          {step === 'done' && (
            <View style={{ alignItems: 'center', gap: 14, marginTop: 24 }}>
              <View style={[styles.logo, { borderColor: c.gold, backgroundColor: c.gold }]}>
                <Icon name="check-bold" size={64} color="#FFFFFF" />
              </View>
              <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: 30, textAlign: 'center' }}>
                {greeting}{prefs.name ? `, ${prefs.name}` : ''}!
              </Text>
              <View style={[styles.summary, { backgroundColor: c.card, borderColor: c.line }]}>
                <Row label="עדה" value={TRADITIONS.find((t) => t.id === prefs.tradition)?.community ?? ''} />
                <Row label="נוסח" value={NUSACHOT.find((n) => n.id === prefs.nusach)?.label ?? ''} />
                <Row label="מיקום" value={resolveCity(prefs).label} last />
              </View>
              <Muted style={{ textAlign: 'center' }}>אפשר לשנות הכול מאוחר יותר במסך הפרופיל.</Muted>
            </View>
          )}
        </ScrollView>
      </Animated.View>

      <GpsSyncOverlay visible={locating} />
      <View style={styles.footer}>
        {step === 'welcome' && <Button title="בואו נתחיל" icon="arrow-left" variant="gold" onPress={next} style={styles.cta} />}
        {step === 'name' && (
          <Button
            title={name.trim() ? 'המשך' : 'דילוג'}
            variant={name.trim() ? 'gold' : 'ghost'}
            onPress={() => {
              setPref('name', name.trim());
              next();
            }}
            style={styles.cta}
          />
        )}
        {(step === 'community' || step === 'nusach' || step === 'place' || step === 'display') && (
          <Button title="המשך" variant="gold" onPress={next} style={styles.cta} />
        )}
        {step === 'done' && <Button title="כניסה לאפליקציה" icon="check-circle" variant="gold" onPress={() => setPref('onboarded', true)} style={styles.cta} />}
      </View>
    </View>
  );
}

function Title({ children, icon }: { children: string; icon: IconName }) {
  const c = usePrefs().colors;
  return (
    <View style={{ gap: 10, marginBottom: 4 }}>
      <View style={[styles.titleIcon, { backgroundColor: c.goldSoft }]}>
        <Icon name={icon} size={30} color={c.gold} />
      </View>
      <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: 28, lineHeight: 36, textAlign: 'right' }} accessibilityRole="header">
        {children}
      </Text>
    </View>
  );
}

function Option({
  label, sub, icon, selected, onPress, compact,
}: { label: string; sub?: string; icon: IconName; selected: boolean; onPress: () => void; compact?: boolean }) {
  const c = usePrefs().colors;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.option,
        compact && { flex: 1 },
        { backgroundColor: selected ? c.goldSoft : c.card, borderColor: selected ? c.gold : c.line, borderWidth: selected ? 2 : 1, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <Icon name={icon} size={26} color={selected ? c.gold : c.textMuted} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: compact ? 17 : 19, textAlign: 'right' }} numberOfLines={1}>{label}</Text>
        {sub && <Text style={{ color: c.textMuted, fontFamily: fonts.ui, fontSize: 13, textAlign: 'right' }}>{sub}</Text>}
      </View>
      {!compact && <Icon name={selected ? 'check-circle' : 'circle-outline'} size={24} color={selected ? c.gold : c.line} />}
    </Pressable>
  );
}

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
  const c = usePrefs().colors;
  return (
    <View style={[styles.row, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.line }]}>
      <Muted>{label}</Muted>
      <T style={{ fontFamily: fonts.uiBold, fontSize: 18 }}>{value}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  backBtn: { width: minTouch, height: minTouch, alignItems: 'center', justifyContent: 'center' },
  dots: { flex: 1, flexDirection: 'row', gap: 6, justifyContent: 'center', alignItems: 'center' },
  dot: { height: 8, borderRadius: 4 },
  body: { padding: 22, paddingBottom: 30 },
  logo: { width: 130, height: 130, borderRadius: 65, borderWidth: 4, alignItems: 'center', justifyContent: 'center' },
  titleIcon: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
  input: { minHeight: 62, borderWidth: 1, borderRadius: radius.card, paddingHorizontal: 20, fontFamily: fonts.ui, fontSize: 20, textAlign: 'right', writingDirection: 'rtl' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 66, borderRadius: radius.card, paddingHorizontal: 16, paddingVertical: 10 },
  gps: { alignItems: 'center', gap: 10, borderWidth: 2, borderRadius: radius.card + 4, paddingVertical: 28, paddingHorizontal: 16 },
  gpsIcon: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
  preview: { borderWidth: 1, borderRadius: radius.card, padding: 18, minHeight: 110, justifyContent: 'center' },
  summary: { alignSelf: 'stretch', borderWidth: 1, borderRadius: radius.card, paddingHorizontal: 18, paddingVertical: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 52 },
  footer: { paddingHorizontal: 22, paddingTop: 8 },
  cta: { minHeight: 60 },
});
