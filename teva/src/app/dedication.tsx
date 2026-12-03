import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { BottomSheet } from '../components/BottomSheet';
import { DedicationFooter } from '../components/DedicationFooter';
import { ScreenFrame } from '../components/ScreenFrame';
import { Button, Chip, Icon, Muted, T } from '../components/ui';
import { usePrefs } from '../lib/prefs';
import { DEDICATION_TYPES, dedicationLines, loadDedication, saveDedication, type Dedication } from '../lib/store';
import { fonts, minTouch, radius } from '../lib/theme';

const STEPS = ['הקדשה', 'שיתוף', 'אישור'];

export default function DedicationScreen() {
  const { colors: c } = usePrefs();
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Dedication>({ type: 'ilui', name: '', relation: 'בן', parent: '' });
  const [typeSheet, setTypeSheet] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDedication().then((x) => x.name !== 'לוחמי וחיילי צה״ל' && setD(x));
  }, []);

  const set = <K extends keyof Dedication>(k: K, v: Dedication[K]) => {
    setSaved(false);
    setD((p) => ({ ...p, [k]: v }));
  };
  const lines = dedicationLines(d);
  const valid = d.name.trim().length > 1;

  const input = [styles.input, { borderColor: c.line, color: c.text, backgroundColor: c.card }];

  const save = async () => {
    setError(null);
    try {
      await saveDedication(d);
      setSaved(true);
    } catch {
      setError('השמירה נכשלה. נסו שוב.');
    }
  };

  return (
    <ScreenFrame title="מקדישים ומשתפים">
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <View style={styles.steps} accessibilityRole="tablist">
          {STEPS.map((s, i) => (
            <Pressable
              key={s}
              onPress={() => (i === 0 || valid) && setStep(i)}
              accessibilityRole="tab"
              accessibilityState={{ selected: step === i }}
              style={[styles.step, { backgroundColor: step === i ? c.active : c.goldSoft }]}
            >
              <Text style={{ color: step === i ? '#FFFFFF' : c.text, fontFamily: fonts.uiBold, fontSize: 16 }}>{`${i + 1} · ${s}`}</Text>
            </Pressable>
          ))}
        </View>

        {step === 0 && (
          <>
            <T style={{ fontFamily: fonts.uiBold, fontSize: 28 }}>למי תרצו להקדיש?</T>
            <Pressable onPress={() => setTypeSheet(true)} accessibilityRole="button" accessibilityLabel={`סוג הקדשה: ${lines.title}`} style={[...input, styles.select]}>
              <Text style={[styles.floating, { color: c.textMuted, backgroundColor: c.bg }]}>סוג הקדשה</Text>
              <T style={{ fontSize: 19, flex: 1 }}>{lines.title}</T>
              <Icon name="menu-down" color={c.textMuted} />
            </Pressable>
            <TextInput
              value={d.name}
              onChangeText={(v) => set('name', v)}
              placeholder="שם להקדשה"
              placeholderTextColor={c.textMuted}
              style={input}
              accessibilityLabel="שם להקדשה"
            />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {(['בן', 'בת'] as const).map((r) => (
                  <Chip key={r} label={r} selected={d.relation === r} onPress={() => set('relation', r)} />
                ))}
              </View>
              <TextInput
                value={d.parent}
                onChangeText={(v) => set('parent', v)}
                placeholder="שם ההורה"
                placeholderTextColor={c.textMuted}
                style={[...input, { flex: 1 }]}
                accessibilityLabel="שם ההורה"
              />
            </View>
            <T style={{ marginTop: 4 }}>כך ההקדשה תופיע בתחתית</T>
            <DedicationFooter dedication={d} compact />
            <Button title="המשך" onPress={() => setStep(1)} disabled={!valid} />
          </>
        )}

        {step === 1 && (
          <>
            <T style={{ fontFamily: fonts.uiBold, fontSize: 26 }}>שתפו את ההקדשה</T>
            <Muted>שלחו לבני המשפחה והחברים, כדי שגם הם יקראו ויתפללו לעילוי ההקדשה.</Muted>
            <DedicationFooter dedication={d} compact />
            <Button
              title="שיתוף"
              icon="share-variant"
              variant="gold"
              onPress={() =>
                Share.share({ message: `${lines.title} ${lines.name}\nקוראים ומתפללים יחד באפליקציית בעל קורא.` }).catch(() => {})
              }
            />
            <Button title="המשך לאישור" onPress={() => setStep(2)} variant="ghost" />
          </>
        )}

        {step === 2 && (
          <>
            <T style={{ fontFamily: fonts.uiBold, fontSize: 26 }}>אישור ההקדשה</T>
            <Muted>ההקדשה תוצג בתחתית דף הקריאה. אפשר לשנות אותה בכל עת.</Muted>
            <DedicationFooter dedication={d} compact />
            <Button title={saved ? 'ההקדשה נשמרה ✓' : 'שמירת הקדשה'} onPress={save} disabled={!valid || saved} />
            {error && <T style={{ color: c.danger, textAlign: 'center' }}>{error}</T>}
          </>
        )}
      </ScrollView>

      <BottomSheet visible={typeSheet} onClose={() => setTypeSheet(false)} label="סוג הקדשה">
        <View style={{ paddingHorizontal: 20, gap: 8 }}>
          {DEDICATION_TYPES.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => {
                set('type', t.id);
                setTypeSheet(false);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: d.type === t.id }}
              style={[styles.option, { backgroundColor: d.type === t.id ? c.goldSoft : 'transparent' }]}
            >
              <T style={{ fontSize: 19, fontFamily: d.type === t.id ? fonts.uiBold : fonts.ui }}>{t.label}</T>
            </Pressable>
          ))}
        </View>
      </BottomSheet>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  steps: { flexDirection: 'row', gap: 8 },
  step: { flex: 1, minHeight: 48, borderRadius: radius.chip + 4, alignItems: 'center', justifyContent: 'center' },
  input: {
    minHeight: 64, borderWidth: 1, borderRadius: radius.card, paddingHorizontal: 20,
    fontFamily: fonts.ui, fontSize: 19, textAlign: 'right', writingDirection: 'rtl',
  },
  select: { flexDirection: 'row', alignItems: 'center' },
  floating: { position: 'absolute', top: -11, end: 24, paddingHorizontal: 6, fontFamily: fonts.ui, fontSize: 14 },
  option: { minHeight: minTouch + 8, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 14 },
});
