import * as DocumentPicker from 'expo-document-picker';
import {
  RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus,
  useAudioRecorder, useAudioRecorderState,
} from 'expo-audio';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { autoSync, type SyncResult } from '../lib/audioAnalysis';
import { resolveCity } from '../lib/cities';
import { sefariaRef } from '../lib/hebrew';
import { parashaByName, PARASHIYOT, portionRefHe, type Portion, type Reading } from '../lib/leyning';
import { usePrefs } from '../lib/prefs';
import { buildTokens, useReading, type Token } from '../lib/reading';
import { getText } from '../lib/sefaria';
import { saveRecording } from '../lib/store';
import { fonts, radius } from '../lib/theme';
import { formatTime, wordAt } from '../lib/timing';
import { BottomSheet } from './BottomSheet';
import { ScreenFrame } from './ScreenFrame';
import { ScriptureText } from './ScriptureText';
import { Button, Card, Icon, Muted, T } from './ui';
import { WheelPicker } from './WheelPicker';

type Step = 'parasha' | 'record' | 'syncing' | 'save';
const CURRENT = '__current__';
const STEPS: { id: Step; label: string }[] = [
  { id: 'parasha', label: 'פרשה' },
  { id: 'record', label: 'הקלטה' },
  { id: 'save', label: 'שמירה' },
];

/**
 * Record a reading in three steps: choose the parasha, record (start / stop / start over), save.
 * After stopping, the words are synced to the recording automatically.
 */
export function RecordFlow({ userName, onDone }: { userName: string; onDone: () => void }) {
  const r = useReading();
  const { prefs, colors: c } = usePrefs();
  const il = resolveCity(prefs).il;

  // Nothing is chosen in advance: the reader picks the parasha, then the aliyah.
  const [parasha, setParasha] = useState<string | null>(null);
  const reading: Reading | null = useMemo(
    () => (parasha === null ? null : parasha === CURRENT ? r.reading : parashaByName(parasha, new Date(), il)),
    [parasha, r.reading, il],
  );
  const [aliyah, setAliyah] = useState<string | null>(null);
  const portion: Portion | null = reading?.portions.find((p) => p.key === aliyah) ?? null;
  const title = reading ? `${reading.title} · ${portion?.label ?? ''}` : '';

  const [step, setStep] = useState<Step>('parasha');
  const [tokens, setTokens] = useState<Token[]>([]);
  const [sheet, setSheet] = useState<'parasha' | 'aliyah' | null>(null);
  const [draft, setDraft] = useState('');
  const [fileUri, setFileUri] = useState<string | null>(null);
  const [result, setResult] = useState<SyncResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const goRecord = async () => {
    if (!portion) return;
    setError(null);
    try {
      const verses = (await Promise.all(portion.ranges.map((x) => getText(x)))).flatMap((x) => x.verses);
      setTokens(buildTokens(verses));
      setFileUri(null);
      setStep('record');
    } catch {
      setError('לא הצלחנו לטעון את הטקסט של העלייה.');
    }
  };

  const onRecorded = async (uri: string) => {
    setFileUri(uri);
    setStep('syncing');
    const began = Date.now();
    const res = await autoSync(uri, tokens).catch(() => null);
    await new Promise((ok) => setTimeout(ok, Math.max(0, 1800 - (Date.now() - began))));
    setResult(res);
    setStep('save');
  };

  const parashaItems = [
    ...(r.bookMode === 'moadim' && r.reading ? [{ id: CURRENT, label: r.reading.title }] : []),
    ...PARASHIYOT.map((p) => ({ id: p.name, label: p.label })),
  ];
  const aliyahItems = (reading?.portions ?? []).map((p) => ({ id: p.key, label: p.label }));
  const stepIndex = step === 'syncing' ? 2 : STEPS.findIndex((s) => s.id === step);

  return (
    <ScreenFrame title="הקלטת קריאה">
      <View style={styles.steps} accessibilityRole="tablist">
        {STEPS.map((s, i) => (
          <View key={s.id} style={[styles.step, { backgroundColor: i === stepIndex ? c.active : c.goldSoft }]} accessibilityState={{ selected: i === stepIndex }}>
            <Text style={{ color: i === stepIndex ? '#FFFFFF' : c.text, fontFamily: fonts.uiBold, fontSize: 15 }}>{`${i + 1} · ${s.label}`}</Text>
          </View>
        ))}
      </View>

      {step === 'parasha' && (
        <ScrollView contentContainerStyle={{ padding: 18, gap: 16, paddingBottom: 40 }}>
          <T style={{ fontFamily: fonts.uiBold, fontSize: 26 }}>איזו קריאה תקליטו?</T>
          <Card style={{ flexDirection: 'row', paddingVertical: 14 }}>
            <Choice
              caption="פרשה"
              value={parashaItems.find((i) => i.id === parasha)?.label ?? 'בחרו פרשה'}
              empty={parasha === null}
              onPress={() => (setDraft(parasha ?? parashaItems[0].id), setSheet('parasha'))}
            />
            <View style={{ width: 1, backgroundColor: c.line }} />
            <Choice
              caption="עלייה"
              value={portion?.label ?? 'בחרו עלייה'}
              empty={!portion}
              disabled={!reading}
              onPress={() => (setDraft(portion?.key ?? aliyahItems[0]?.id ?? ''), setSheet('aliyah'))}
            />
          </Card>
          {portion && <Muted style={{ textAlign: 'center' }}>{portionRefHe(portion)}</Muted>}
          {error && <T style={{ color: c.danger, textAlign: 'center' }}>{error}</T>}
          <Button title="המשך להקלטה" icon="microphone" variant="gold" onPress={goRecord} disabled={!portion} style={{ minHeight: 60 }} />
        </ScrollView>
      )}

      {step === 'record' && <RecordStep tokens={tokens} title={title} onRecorded={onRecorded} onBack={() => setStep('parasha')} />}

      {step === 'syncing' && <Syncing title={title} />}

      {step === 'save' && fileUri && (
        <SaveStep
          uri={fileUri}
          tokens={tokens}
          result={result}
          title={title}
          onRestart={() => (setFileUri(null), setStep('record'))}
          onSave={async () => {
            await saveRecording({
              fileUri,
              mimeType: undefined,
              ref: portion ? portion.ranges.map(sefariaRef).join('|') : '',
              refLabel: title,
              tradition: r.tradition,
              wordTimings: result?.timings ?? [],
              userName,
            });
            onDone();
          }}
        />
      )}

      <BottomSheet visible={sheet !== null} onClose={() => setSheet(null)} label={sheet === 'parasha' ? 'בחירת פרשה' : 'בחירת עלייה'}>
        <T style={{ fontFamily: fonts.uiBold, fontSize: 19, textAlign: 'center', paddingBottom: 4 }}>{sheet === 'parasha' ? 'בחירת פרשה' : 'בחירת עלייה'}</T>
        {sheet && <WheelPicker key={sheet} items={sheet === 'parasha' ? parashaItems : aliyahItems} value={draft} onChange={setDraft} />}
        <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
          <Button
            title="בחירה"
            icon="check-circle"
            variant="gold"
            onPress={() => {
              if (sheet === 'parasha') {
                setParasha(draft);
                setAliyah(null);
              } else setAliyah(draft);
              setSheet(null);
            }}
            style={{ minHeight: 56 }}
          />
        </View>
      </BottomSheet>
    </ScreenFrame>
  );
}

function Choice({
  caption, value, onPress, empty, disabled,
}: { caption: string; value: string; onPress: () => void; empty?: boolean; disabled?: boolean }) {
  const c = usePrefs().colors;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`${caption}: ${value}`}
      accessibilityState={{ disabled }}
      style={[styles.choice, { opacity: disabled ? 0.4 : 1 }]}
    >
      <Text style={{ color: c.textMuted, fontFamily: fonts.ui, fontSize: 13 }}>{caption}</Text>
      <Text style={{ color: empty ? c.gold : c.text, fontFamily: empty ? fonts.uiMedium : fonts.uiBold, fontSize: empty ? 17 : 20 }} numberOfLines={1}>
        {value}
      </Text>
    </Pressable>
  );
}

/** Step 2: the text to read, with start / stop / start over. */
function RecordStep({ tokens, title, onRecorded, onBack }: { tokens: Token[]; title: string; onRecorded: (uri: string) => void; onBack: () => void }) {
  const c = usePrefs().colors;
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const state = useAudioRecorderState(recorder, 250);
  const [error, setError] = useState<string | null>(null);
  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!state.isRecording) return;
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [state.isRecording, pulse]);

  const start = async () => {
    setError(null);
    const perm = await requestRecordingPermissionsAsync().catch(() => null);
    if (!perm?.granted) {
      setError('צריך לאשר גישה למיקרופון כדי להקליט.');
      return;
    }
    try {
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true }).catch(() => {});
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch {
      setError('לא הצלחנו להתחיל הקלטה במכשיר הזה.');
    }
  };

  const stop = async () => {
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false }).catch(() => {});
    if (recorder.uri) onRecorded(recorder.uri);
    else setError('ההקלטה לא נשמרה. נסו שוב.');
  };

  const upload = async () => {
    setError(null);
    const res = await DocumentPicker.getDocumentAsync({ type: 'audio/*', copyToCacheDirectory: true });
    if (!res.canceled && res.assets[0]) onRecorded(res.assets[0].uri);
  };

  const restart = async () => {
    if (state.isRecording) await recorder.stop();
    start();
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 10, paddingBottom: 220 }}>
        <T style={{ fontFamily: fonts.uiBold, fontSize: 18 }}>{title}</T>
        <Muted>{state.isRecording ? 'מקליטים… קראו את הטקסט, ובסוף לחצו ״עצור הקלטה״.' : 'לחצו ״התחל הקלטה״ וקראו את העלייה, או העלו קובץ הקלטה קיים.'}</Muted>
        <ScriptureText tokens={tokens} activeIndex={-1} />
      </ScrollView>
      <View style={[styles.bar, { backgroundColor: c.player }]}>
        {state.isRecording ? (
          <>
            <View style={styles.recRow}>
              <Animated.View style={[styles.recDot, { opacity: pulse.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.3, 1] }) }]} />
              <Text style={{ color: '#FFFFFF', fontFamily: fonts.uiBold, fontSize: 22 }}>{formatTime(state.durationMillis / 1000)}</Text>
            </View>
            <Pressable onPress={stop} accessibilityRole="button" accessibilityLabel="עצור הקלטה" style={[styles.big, { backgroundColor: '#C0392B' }]}>
              <Icon name="stop" size={30} color="#FFFFFF" />
              <Text style={styles.bigText}>עצור הקלטה</Text>
            </Pressable>
            <Button title="התחל מחדש" icon="restart" variant="ghost" onPress={restart} />
          </>
        ) : (
          <>
            <Pressable onPress={start} accessibilityRole="button" accessibilityLabel="התחל הקלטה" style={[styles.big, { backgroundColor: c.gold }]}>
              <Icon name="microphone" size={30} color="#FFFFFF" />
              <Text style={styles.bigText}>התחל הקלטה</Text>
            </Pressable>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button title="העלאת קובץ" icon="upload" variant="ghost" onPress={upload} style={{ flex: 1 }} />
              <Button title="שינוי פרשה" icon="book-open-page-variant" variant="ghost" onPress={onBack} style={{ flex: 1 }} />
            </View>
          </>
        )}
        {error && <Text style={{ color: '#F2A497', textAlign: 'center', fontFamily: fonts.ui }}>{error}</Text>}
      </View>
    </View>
  );
}

function Syncing({ title }: { title: string }) {
  const c = usePrefs().colors;
  const [spin] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [spin]);
  return (
    <View style={styles.center} accessibilityLiveRegion="polite">
      <Animated.View style={[styles.halo, { borderColor: c.gold, transform: [{ scale: spin.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.12, 1] }) }] }]}>
        <Icon name="waveform" size={48} color={c.gold} />
      </Animated.View>
      <T style={{ fontFamily: fonts.uiBold, fontSize: 22 }}>מסנכרנים את ההקלטה…</T>
      <Muted>{title}</Muted>
    </View>
  );
}

/** Step 3: listen with the words highlighted, then save or start over. */
function SaveStep({
  uri, tokens, result, title, onRestart, onSave,
}: { uri: string; tokens: Token[]; result: SyncResult | null; title: string; onRestart: () => void; onSave: () => Promise<void> }) {
  const c = usePrefs().colors;
  const player = useAudioPlayer({ uri }, { updateInterval: 80 });
  const status = useAudioPlayerStatus(player);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timings = result?.timings ?? [];
  const active = status.playing || status.currentTime > 0 ? wordAt(timings, status.currentTime) : -1;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 10, paddingBottom: 230 }}>
        <T style={{ fontFamily: fonts.uiBold, fontSize: 18 }}>{title}</T>
        <Muted>השמיעו את ההקלטה: המילה הנקראת מודגשת. אם הכול טוב, שמרו.</Muted>
        {result?.mismatch && <Muted style={{ color: c.danger }}>נראה שההקלטה לא תואמת את הטקסט. כדאי להתחיל מחדש.</Muted>}
        <ScriptureText
          tokens={tokens}
          activeIndex={active}
          onWordPress={(i) => {
            const t = timings[i];
            if (t !== undefined) player.seekTo(t).then(() => player.play());
          }}
        />
      </ScrollView>
      <View style={[styles.bar, { backgroundColor: c.player }]}>
        <View style={styles.recRow}>
          <Pressable
            onPress={() => (status.playing ? player.pause() : player.play())}
            accessibilityRole="button"
            accessibilityLabel={status.playing ? 'השהיה' : 'השמעה'}
            style={[styles.play, { backgroundColor: c.gold }]}
          >
            <Icon name={status.playing ? 'pause' : 'play'} size={28} color="#FFFFFF" />
          </Pressable>
          <Text style={{ color: '#BDB4A3', fontFamily: fonts.ui }}>{formatTime(status.currentTime)} / {formatTime(status.duration)}</Text>
        </View>
        <Button
          title={saving ? 'שומרים…' : 'שמירת ההקלטה'}
          icon="check-circle"
          variant="gold"
          disabled={saving}
          onPress={async () => {
            setSaving(true);
            setError(null);
            player.pause();
            try {
              await onSave();
            } catch {
              setError('השמירה נכשלה. נסו שוב.');
              setSaving(false);
            }
          }}
          style={{ minHeight: 58 }}
        />
        <Button title="התחל מחדש" icon="restart" variant="ghost" onPress={() => (player.pause(), onRestart())} />
        {error && <Text style={{ color: '#F2A497', textAlign: 'center', fontFamily: fonts.ui }}>{error}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  steps: { flexDirection: 'row', gap: 8, paddingHorizontal: 18, paddingTop: 14 },
  step: { flex: 1, minHeight: 44, borderRadius: radius.chip + 4, alignItems: 'center', justifyContent: 'center' },
  choice: { flex: 1, alignItems: 'center', gap: 4, minHeight: 60, justifyContent: 'center' },
  bar: { position: 'absolute', start: 12, end: 12, bottom: 16, borderRadius: radius.card + 4, padding: 14, gap: 10 },
  big: { minHeight: 72, borderRadius: radius.card, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center' },
  bigText: { color: '#FFFFFF', fontFamily: fonts.uiBold, fontSize: 24 },
  recRow: { flexDirection: 'row', alignItems: 'center', gap: 12, justifyContent: 'center' },
  recDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#E74C3C' },
  play: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  halo: { width: 120, height: 120, borderRadius: 60, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
});
