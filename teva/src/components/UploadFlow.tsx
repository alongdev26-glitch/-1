import * as DocumentPicker from 'expo-document-picker';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { autoSync, type SyncResult } from '../lib/audioAnalysis';
import { cityById } from '../lib/cities';
import { parashaByName, PARASHIYOT, portionRefHe, type Portion, type Reading } from '../lib/leyning';
import { usePrefs } from '../lib/prefs';
import { buildTokens, useReading, type Token } from '../lib/reading';
import { getText } from '../lib/sefaria';
import { saveRecording } from '../lib/store';
import { fonts, radius } from '../lib/theme';
import { formatTime, wordAt } from '../lib/timing';
import { alignWithVerseStarts } from '../lib/align';
import { sefariaRef } from '../lib/hebrew';
import { BottomSheet } from './BottomSheet';
import { ScreenFrame } from './ScreenFrame';
import { ScriptureText } from './ScriptureText';
import { Button, Card, Icon, Muted, T } from './ui';
import { WheelPicker } from './WheelPicker';

export type Upload = { uri: string; name: string; mimeType?: string };

type Step = 'choose' | 'syncing' | 'review' | 'manual' | 'verses';
const CURRENT = '__current__';

/**
 * Upload a recording: first choose which reading it is, then pick the file; the app lines the words
 * up with the audio (a short loading screen), you check it by listening, then save.
 */
export function UploadFlow({ userName, onDone }: { userName: string; onDone: () => void }) {
  const [upload, setUpload] = useState<Upload | null>(null);
  const r = useReading();
  const { prefs, colors: c } = usePrefs();
  const il = cityById(prefs.city).il;

  // Which reading the recording belongs to. Starts on what the reading screen shows.
  const [parasha, setParasha] = useState<string>(r.bookMode === 'parasha' ? r.parasha : CURRENT);
  const reading: Reading | null = useMemo(
    () => (parasha === CURRENT ? r.reading : parashaByName(parasha, new Date(), il)),
    [parasha, r.reading, il],
  );
  const [aliyah, setAliyah] = useState<string>(r.portion?.key ?? '1');
  const portion: Portion | null = reading?.portions.find((p) => p.key === aliyah) ?? reading?.portions[0] ?? null;

  const [step, setStep] = useState<Step>('choose');
  const [tokens, setTokens] = useState<Token[]>([]);
  const [result, setResult] = useState<SyncResult | null>(null);
  const [timings, setTimings] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [sheet, setSheet] = useState<'parasha' | 'aliyah' | null>(null);
  const [draft, setDraft] = useState('');

  const pickFile = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: 'audio/*', copyToCacheDirectory: true });
    if (res.canceled || !res.assets[0]) return;
    const a = res.assets[0];
    const file = { uri: a.uri, name: a.name, mimeType: a.mimeType ?? undefined };
    setUpload(file);
    startSync(file);
  };

  const startSync = async (file: Upload | null = upload) => {
    if (!portion || !file) return;
    setError(null);
    setStep('syncing');
    const began = Date.now();
    try {
      const verses = (await Promise.all(portion.ranges.map((x) => getText(x)))).flatMap((x) => x.verses);
      const tk = buildTokens(verses);
      const res = await autoSync(file.uri, tk);
      // Keep the loading screen up for a moment so the steps can be read.
      await new Promise((ok) => setTimeout(ok, Math.max(0, 2200 - (Date.now() - began))));
      setTokens(tk);
      setResult(res);
      setTimings(res.timings);
      setStep('review');
    } catch {
      setError('לא הצלחנו לקרוא את קובץ ההקלטה. נסו קובץ אחר (MP3 או M4A).');
      setStep('choose');
    }
  };

  const title = reading ? `${reading.title} · ${portion?.label ?? ''}` : '';

  if (step === 'syncing') return <SyncingScreen title={title} />;

  if (upload && (step === 'review' || step === 'manual' || step === 'verses')) {
    return (
      <Review
        upload={upload}
        tokens={tokens}
        timings={timings}
        setTimings={setTimings}
        result={result}
        mode={step === 'review' ? 'review' : step}
        setMode={setStep}
        title={title}
        onChangeReading={() => setStep('choose')}
        onSave={async () => {
          await saveRecording({
            fileUri: upload.uri,
            mimeType: upload.mimeType,
            ref: portion ? portion.ranges.map(sefariaRef).join('|') : '',
            refLabel: title,
            tradition: r.tradition,
            wordTimings: timings,
            userName,
          });
          onDone();
        }}
      />
    );
  }

  const parashaItems = [
    ...(r.bookMode === 'moadim' && r.reading ? [{ id: CURRENT, label: r.reading.title }] : []),
    ...PARASHIYOT.map((p) => ({ id: p.name, label: p.label })),
  ];
  const aliyahItems = (reading?.portions ?? []).map((p) => ({ id: p.key, label: p.label }));

  return (
    <ScreenFrame title="העלאת הקלטה">
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16, paddingBottom: 40 }}>
        <T style={{ fontFamily: fonts.uiBold, fontSize: 24 }}>1 · בחרו פרשה ועלייה</T>
        <Muted>קודם בוחרים מה מוקלט, כדי שהמילים יסתנכרנו לפרשה הנכונה.</Muted>
        <Card style={{ flexDirection: 'row', paddingVertical: 14 }}>
          <Choice
            caption="פרשה"
            value={parashaItems.find((i) => i.id === parasha)?.label ?? ''}
            onPress={() => {
              setDraft(parasha);
              setSheet('parasha');
            }}
          />
          <View style={{ width: 1, backgroundColor: c.line }} />
          <Choice
            caption="עלייה"
            value={portion?.label ?? ''}
            onPress={() => {
              setDraft(portion?.key ?? '');
              setSheet('aliyah');
            }}
          />
        </Card>
        {portion && <Muted style={{ textAlign: 'center' }}>{portionRefHe(portion)}</Muted>}
        {error && <T style={{ color: c.danger, textAlign: 'center' }}>{error}</T>}
        <T style={{ fontFamily: fonts.uiBold, fontSize: 24, marginTop: 8 }}>2 · בחרו את קובץ ההקלטה</T>
        {upload && (
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Icon name="waveform" color={c.gold} />
            <T style={{ flex: 1, fontFamily: fonts.uiBold }} numberOfLines={1}>{upload.name}</T>
          </Card>
        )}
        <Button
          title={upload ? 'החלפת קובץ' : 'בחירת קובץ ההקלטה'}
          icon="upload"
          variant={upload ? 'ghost' : 'gold'}
          onPress={pickFile}
          disabled={!portion}
          style={{ minHeight: 60 }}
        />
        {upload && (
          <Button title="סנכרון מחדש" icon="waveform" variant="gold" onPress={() => startSync()} disabled={!portion} style={{ minHeight: 56 }} />
        )}
        <Muted style={{ textAlign: 'center', fontSize: 13 }}>אחרי בחירת הקובץ הסנכרון מתחיל לבד.</Muted>
      </ScrollView>

      <BottomSheet visible={sheet !== null} onClose={() => setSheet(null)} label={sheet === 'parasha' ? 'בחירת פרשה' : 'בחירת עלייה'}>
        <T style={{ fontFamily: fonts.uiBold, fontSize: 19, textAlign: 'center', paddingBottom: 4 }}>
          {sheet === 'parasha' ? 'בחירת פרשה' : 'בחירת עלייה'}
        </T>
        {sheet && (
          <WheelPicker key={sheet} items={sheet === 'parasha' ? parashaItems : aliyahItems} value={draft} onChange={setDraft} />
        )}
        <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
          <Button
            title="בחירה"
            icon="check-circle"
            variant="gold"
            onPress={() => {
              if (sheet === 'parasha') {
                setParasha(draft);
                setAliyah('1');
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

const usePrefsColors = () => usePrefs().colors;

function Choice({ caption, value, onPress }: { caption: string; value: string; onPress: () => void }) {
  const c = usePrefsColors();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${caption}: ${value}`} style={styles.choice}>
      <Text style={{ color: c.textMuted, fontFamily: fonts.ui, fontSize: 13 }}>{caption}</Text>
      <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: 19 }} numberOfLines={1}>{value}</Text>
    </Pressable>
  );
}

const STEPS = ['טוענים את ההקלטה', 'מנתחים את הקול וההפסקות', 'מתאימים כל מילה לזמן שלה'];

/** Short loading screen while the words are matched to the audio. */
function SyncingScreen({ title }: { title: string }) {
  const c = usePrefsColors();
  const [spin] = useState(() => new Animated.Value(0));
  const [bar] = useState(() => new Animated.Value(0));
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }));
    loop.start();
    Animated.timing(bar, { toValue: 1, duration: 2200, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
    const t1 = setTimeout(() => setStepIdx(1), 700);
    const t2 = setTimeout(() => setStepIdx(2), 1500);
    return () => {
      loop.stop();
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [spin, bar]);

  const scale = spin.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.15, 1] });
  const opacity = spin.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.5, 1, 0.5] });

  return (
    <View style={[styles.syncing, { backgroundColor: c.bg }]} accessibilityLiveRegion="polite" accessibilityLabel="מסנכרנים את ההקלטה עם הטקסט">
      <View style={styles.halo}>
        <Animated.View style={[styles.haloRing, { borderColor: c.gold, transform: [{ scale }], opacity }]} />
        <View style={[styles.haloCore, { backgroundColor: c.goldSoft, borderColor: c.gold }]}>
          <Icon name="waveform" size={48} color={c.gold} />
        </View>
      </View>
      <T style={{ fontFamily: fonts.uiBold, fontSize: 24, textAlign: 'center' }}>מסנכרנים את ההקלטה…</T>
      <Muted style={{ textAlign: 'center' }}>{title}</Muted>
      <View style={[styles.track, { backgroundColor: c.line }]}>
        <Animated.View
          style={[styles.fill, { backgroundColor: c.gold, width: bar.interpolate({ inputRange: [0, 1], outputRange: ['4%', '100%'] }) }]}
        />
      </View>
      <View style={{ gap: 8, alignSelf: 'stretch', paddingHorizontal: 32 }}>
        {STEPS.map((s, i) => (
          <View key={s} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, opacity: i <= stepIdx ? 1 : 0.35 }}>
            <Icon name={i < stepIdx ? 'check-circle' : 'circle-outline'} size={20} color={c.gold} />
            <T>{s}</T>
          </View>
        ))}
      </View>
    </View>
  );
}

function Review({
  upload, tokens, timings, setTimings, result, mode, setMode, title, onChangeReading, onSave,
}: {
  upload: Upload;
  tokens: Token[];
  timings: number[];
  setTimings: (t: number[] | ((p: number[]) => number[])) => void;
  result: SyncResult | null;
  mode: 'review' | 'manual' | 'verses';
  setMode: (m: 'review' | 'manual' | 'verses') => void;
  title: string;
  onChangeReading: () => void;
  onSave: () => Promise<void>;
}) {
  const c = usePrefsColors();
  const player = useAudioPlayer({ uri: upload.uri }, { updateInterval: 50 });
  const status = useAudioPlayerStatus(player);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const manual = mode !== 'review';
  const manualTimes = useRef<number[]>([]);
  const [manualCount, setManualCount] = useState(0);
  // Index of each verse's first word, for the one-tap-per-verse mode.
  const verseFirsts = useMemo(() => tokens.map((t, i) => (i === 0 || t.verseStart !== undefined ? i : -1)).filter((i) => i >= 0), [tokens]);
  const targetCount = mode === 'verses' ? verseFirsts.length : tokens.length;

  const active = manual
    ? mode === 'verses'
      ? verseFirsts[Math.min(manualCount, verseFirsts.length - 1)]
      : Math.min(manualCount, tokens.length - 1)
    : status.playing || status.currentTime > 0
      ? wordAt(timings, status.currentTime)
      : -1;

  const startManual = (m: 'manual' | 'verses') => {
    manualTimes.current = [];
    setManualCount(0);
    player.seekTo(0);
    setMode(m);
  };
  const tapNext = () => {
    if (!status.playing) player.play();
    manualTimes.current.push(status.currentTime);
    const n = manualTimes.current.length;
    setManualCount(n);
    if (n >= targetCount) finishManual();
  };
  const finishManual = () => {
    const taps = [...manualTimes.current];
    if (mode === 'verses') setTimings(alignWithVerseStarts(tokens, taps, status.duration, result?.env));
    else if (taps.length >= tokens.length) setTimings(taps);
    player.pause();
    setMode('review');
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      player.pause();
      await onSave();
    } catch {
      setError('ההעלאה נכשלה. בדקו את החיבור ונסו שוב.');
      setSaving(false);
    }
  };

  return (
    <ScreenFrame title={mode === 'verses' ? 'סנכרון לפי פסוקים' : mode === 'manual' ? 'תיקון ידני' : 'בדיקת הסנכרון'}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12, paddingBottom: 300 }}>
        <T style={{ fontFamily: fonts.uiBold, fontSize: 18 }}>{title}</T>
        {mode === 'verses' ? (
          <Muted>
            לחצו ״פסוק חדש״ בכל פעם שהקורא מתחיל פסוק (המילה המודגשת). האפליקציה תמקם לבד את המילים שבתוך כל פסוק.{' '}
            {manualCount}/{verseFirsts.length} פסוקים
          </Muted>
        ) : manual ? (
          <Muted>לחצו ״הבא״ בדיוק כשהקורא מתחיל כל מילה. {manualCount}/{tokens.length}</Muted>
        ) : (
          <Muted>
            השמיעו את ההקלטה ובדקו שהמילה המודגשת היא המילה שנקראת. לחיצה על מילה קופצת אליה.
            {result?.approximate ? ' במכשיר הזה הסנכרון משוער לפי אורך ההקלטה; אפשר לדייק בתיקון ידני.' : ''}
          </Muted>
        )}
        {result?.mismatch && !manual && (
          <Card style={{ borderColor: c.danger, gap: 8 }}>
            <T style={{ color: c.danger, fontFamily: fonts.uiBold }}>נראה שההקלטה לא מתאימה לעלייה שנבחרה</T>
            <Muted>
              אורך ההקלטה לא מתאים לכמות המילים ({result.rate.toFixed(1)} מילים בשנייה). בדקו שבחרתם את הפרשה והעלייה הנכונות.
            </Muted>
            <Button title="שינוי פרשה או עלייה" icon="book-open-page-variant" variant="ghost" onPress={onChangeReading} />
          </Card>
        )}
        <ScriptureText
          tokens={tokens}
          activeIndex={active}
          onWordPress={
            manual
              ? undefined
              : (i) => {
                  const t = timings[i];
                  if (t !== undefined) player.seekTo(t).then(() => player.play());
                }
          }
        />
      </ScrollView>

      <View style={[styles.bar, { backgroundColor: c.player }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable
            onPress={() => (status.playing ? player.pause() : player.play())}
            accessibilityRole="button"
            accessibilityLabel={status.playing ? 'השהיה' : 'השמעה'}
            style={[styles.play, { backgroundColor: c.gold }]}
          >
            <Icon name={status.playing ? 'pause' : 'play'} size={30} color="#FFFFFF" />
          </Pressable>
          <Text style={{ color: '#BDB4A3', fontFamily: fonts.ui, fontSize: 14 }}>
            {formatTime(status.currentTime)} / {formatTime(status.duration)}
          </Text>
        </View>
        {manual ? (
          <>
            <Pressable
              onPress={tapNext}
              accessibilityRole="button"
              accessibilityLabel={mode === 'verses' ? 'פסוק חדש' : 'המילה הבאה'}
              style={[styles.next, { backgroundColor: c.gold }]}
            >
              <Text style={{ color: '#FFFFFF', fontFamily: fonts.uiBold, fontSize: 24 }}>{mode === 'verses' ? 'פסוק חדש' : 'הבא'}</Text>
            </Pressable>
            <Pressable onPress={() => setMode('review')} accessibilityRole="button" style={{ alignItems: 'center', minHeight: 40, justifyContent: 'center' }}>
              <Text style={{ color: '#BDB4A3', fontFamily: fonts.ui }}>ביטול</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Button title={saving ? 'שומרים…' : 'שמירת ההקלטה'} icon="check-circle" variant="gold" onPress={save} disabled={saving} />
            <Button title="סנכרון לפי פסוקים (לחיצה בכל פסוק)" icon="gesture-tap" variant="ghost" onPress={() => startManual('verses')} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button title="מילה-מילה" icon="cursor-default-click" variant="ghost" onPress={() => startManual('manual')} style={{ flex: 1 }} />
              <Button title="שינוי עלייה" icon="book-open-page-variant" variant="ghost" onPress={onChangeReading} style={{ flex: 1 }} />
            </View>
          </>
        )}
        {error && <Text style={{ color: '#F2A497', textAlign: 'center', fontFamily: fonts.ui }}>{error}</Text>}
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  choice: { flex: 1, alignItems: 'center', gap: 4, minHeight: 56, justifyContent: 'center' },
  syncing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18, padding: 24 },
  halo: { width: 140, height: 140, alignItems: 'center', justifyContent: 'center' },
  haloRing: { position: 'absolute', width: 140, height: 140, borderRadius: 70, borderWidth: 3 },
  haloCore: { width: 100, height: 100, borderRadius: 50, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  track: { width: '80%', height: 8, borderRadius: 4, overflow: 'hidden', flexDirection: 'row' },
  fill: { height: 8, borderRadius: 4 },
  bar: { position: 'absolute', start: 12, end: 12, bottom: 16, borderRadius: radius.card + 4, padding: 14, gap: 10 },
  play: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  next: { minHeight: 72, borderRadius: radius.card, alignItems: 'center', justifyContent: 'center' },
});
