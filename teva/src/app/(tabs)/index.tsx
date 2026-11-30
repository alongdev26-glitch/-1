import Slider from '@react-native-community/slider';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../../components/BottomSheet';
import { DedicationFooter } from '../../components/DedicationFooter';
import { Player } from '../../components/Player';
import { ScriptureText } from '../../components/ScriptureText';
import { Button, Card, Icon, Muted, T } from '../../components/ui';
import { WheelPicker } from '../../components/WheelPicker';
import { MOADIM } from '../../lib/leyning';
import { TRADITIONS, usePrefs, type Tradition } from '../../lib/prefs';
import { useReading } from '../../lib/reading';
import { DEFAULT_DEDICATION, listRecordings, loadDedication, type Dedication, type Recording } from '../../lib/store';
import { fonts, minTouch, radius } from '../../lib/theme';
import { wordAt } from '../../lib/timing';

type SheetKind = 'tradition' | 'book' | 'moed' | 'aliyah' | 'recordings' | null;

const BOOKS = [
  { id: 'parasha', label: 'פרשת השבוע' },
  { id: 'moadim', label: 'מועדים' },
] as const;

export default function ReadingScreen() {
  const { prefs, setPref, colors: c } = usePrefs();
  const r = useReading();
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [draft, setDraft] = useState<string>('');
  const [dedication, setDedication] = useState<Dedication>(DEFAULT_DEDICATION);
  const recKey = `${r.portionRef}|${r.tradition}`;
  const [recState, setRecState] = useState<{ key: string; list: Recording[]; selectedId: string | null } | null>(null);
  const recordings = recState?.key === recKey ? recState.list : [];
  const recording = recordings.find((x) => x.id === recState?.selectedId) ?? null;
  const setRecording = (rec: Recording) => setRecState((s) => (s ? { ...s, selectedId: rec.id } : s));

  const player = useAudioPlayer(null, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);

  useFocusEffect(
    useCallback(() => {
      loadDedication().then(setDedication);
    }, []),
  );

  useEffect(() => {
    let alive = true;
    player.pause();
    if (!r.portionRef) return;
    listRecordings({ ref: r.portionRef, tradition: r.tradition }).then((list) => {
      if (alive) setRecState({ key: recKey, list, selectedId: list[0]?.id ?? null });
    });
    return () => {
      alive = false;
    };
  }, [recKey, r.portionRef, r.tradition, player]);

  useEffect(() => {
    if (recording) player.replace({ uri: recording.audioUrl });
  }, [recording, player]);

  const activeIndex = useMemo(
    () => (recording && (status.playing || status.currentTime > 0) ? wordAt(recording.wordTimings, status.currentTime) : -1),
    [recording, status.playing, status.currentTime],
  );

  const onWordPress = useCallback(
    (i: number) => {
      const t = recording?.wordTimings[i];
      if (t === undefined) return;
      player.seekTo(t).then(() => player.play());
    },
    [recording, player],
  );

  const openSheet = (kind: Exclude<SheetKind, null>) => {
    const current = {
      tradition: r.tradition,
      book: r.bookMode,
      moed: r.bookMode === 'moadim' ? r.moed : String(r.shabbatIdx),
      aliyah: r.portion?.key ?? '',
      recordings: '',
    }[kind];
    setDraft(current);
    setSheet(kind);
  };

  const confirm = () => {
    if (sheet === 'tradition') r.setTradition(draft as Tradition);
    if (sheet === 'book') r.setBookMode(draft as 'parasha' | 'moadim');
    if (sheet === 'moed') {
      if (r.bookMode === 'moadim') r.setMoed(draft as typeof r.moed);
      else r.setShabbatIdx(Number(draft));
    }
    if (sheet === 'aliyah') r.setPortionKey(draft);
    setSheet(null);
  };

  const traditionLabel = TRADITIONS.find((t) => t.id === r.tradition)?.label ?? '';
  const moedLabel =
    r.bookMode === 'moadim' ? MOADIM.find((m) => m.id === r.moed)?.label ?? '' : r.shabbatot[r.shabbatIdx]?.parasha ?? '';

  const sheetItems: { id: string; label: string }[] =
    sheet === 'tradition'
      ? TRADITIONS.map((t) => ({ id: t.id, label: t.label }))
      : sheet === 'book'
        ? BOOKS.map((b) => ({ id: b.id, label: b.label }))
        : sheet === 'moed'
          ? r.bookMode === 'moadim'
            ? MOADIM
            : r.shabbatot.map((s, i) => ({ id: String(i), label: s.parasha }))
          : sheet === 'aliyah'
            ? (r.reading?.portions ?? []).map((p) => ({ id: p.key, label: p.label }))
            : [];
  const sheetTitle = { tradition: 'בחירת מסורת', book: 'בחירת ספר', moed: r.bookMode === 'moadim' ? 'בחירת מועד' : 'בחירת פרשה', aliyah: 'בחירת עלייה', recordings: 'הקלטות לעלייה' }[sheet ?? 'tradition'];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={styles.content} stickyHeaderIndices={[2]}>
        {/* 0: selection card */}
        <Card style={{ paddingHorizontal: 8, paddingVertical: 14 }}>
          <View style={styles.columns}>
            <Column caption="מסורת" value={traditionLabel} onPress={() => openSheet('tradition')} />
            <Divider />
            <Column caption="ספר" value={r.bookMode === 'moadim' ? 'מועדים' : 'פרשת השבוע'} onPress={() => openSheet('book')} />
            <Divider />
            <Column caption={r.bookMode === 'moadim' ? 'מועד' : 'פרשה'} value={moedLabel} onPress={() => openSheet('moed')} flex={1.4} />
            <Divider />
            <Column caption="עלייה" value={r.portion?.label ?? '—'} onPress={() => openSheet('aliyah')} />
          </View>
          <Muted style={{ textAlign: 'center', marginTop: 10 }}>{r.subtitle}</Muted>
        </Card>

        {/* 1: player */}
        <Player
          title="השמעת הקלטה"
          subtitle={
            recording
              ? `קורא/ת: ${recording.userName} · ${recording.likes} לייקים`
              : recordings.length === 0
                ? 'אין עדיין הקלטה לעלייה הזאת · אפשר להעלות'
                : 'בחירת הקלטה'
          }
          enabled={!!recording}
          playing={status.playing}
          currentTime={status.currentTime}
          duration={status.duration}
          onToggle={() => (status.playing ? player.pause() : player.play())}
          onSeek={(s) => player.seekTo(s)}
          onPressInfo={() => setSheet('recordings')}
        />

        {/* 2: sticky toolbar */}
        <View style={[styles.toolbar, { backgroundColor: c.bg }]}>
          <View style={[styles.sliderBox, { backgroundColor: c.card, borderColor: c.line }]}>
            <Text style={[styles.tt, { color: c.gold, fontSize: 14 }]} accessibilityElementsHidden>Tt</Text>
            <Slider
              style={{ flex: 1, height: minTouch }}
              minimumValue={20}
              maximumValue={44}
              step={1}
              value={prefs.fontSize}
              onSlidingComplete={(v) => setPref('fontSize', v)}
              minimumTrackTintColor={c.gold}
              maximumTrackTintColor={c.line}
              thumbTintColor={c.gold}
              inverted={Platform.OS === 'web'}
              accessibilityLabel="גודל גופן"
            />
            <Text style={[styles.tt, { color: c.gold, fontSize: 22 }]} accessibilityElementsHidden>Tt</Text>
          </View>
          <Pressable
            onPress={() => setPref('nikud', !prefs.nikud)}
            accessibilityRole="switch"
            accessibilityState={{ checked: prefs.nikud }}
            accessibilityLabel="ניקוד"
            style={[styles.toggle, { backgroundColor: prefs.nikud ? c.goldSoft : c.card, borderColor: prefs.nikud ? c.gold : c.line }]}
          >
            <Text style={{ fontFamily: fonts.scriptureBold, fontSize: 26, color: c.text, lineHeight: 34 }}>{prefs.nikud ? 'אָ' : 'א'}</Text>
            <Text style={{ fontFamily: fonts.ui, fontSize: 11, color: c.textMuted }}>{prefs.nikud ? 'ניקוד' : 'בלי ניקוד'}</Text>
          </Pressable>
        </View>

        {/* 3: text */}
        <View style={styles.textBox}>
          {r.loading && <ActivityIndicator color={c.gold} size="large" style={{ marginVertical: 40 }} />}
          {!r.loading && r.error && (
            <Card style={{ alignItems: 'center', gap: 12 }}>
              <Icon name="cloud-off-outline" size={36} color={c.gold} />
              <T style={{ textAlign: 'center' }}>{r.error}</T>
              <Button title="ניסיון נוסף" icon="restart" onPress={r.retry} variant="ghost" />
            </Card>
          )}
          {!r.loading && !r.error && (
            <ScriptureText tokens={r.tokens} activeIndex={activeIndex} onWordPress={recording ? onWordPress : undefined} />
          )}
          {r.offline && !r.loading && <Muted style={{ textAlign: 'center', marginTop: 12 }}>הטקסט נטען מהזיכרון של המכשיר</Muted>}
        </View>

        <DedicationFooter dedication={dedication} />
      </ScrollView>

      <BottomSheet visible={sheet !== null && sheet !== 'recordings'} onClose={() => setSheet(null)} label={sheetTitle}>
        <View style={styles.sheetHeader}>
          <T style={{ fontFamily: fonts.uiMedium, fontSize: 17 }}>{sheetTitle}</T>
          <Pressable onPress={confirm} accessibilityRole="button" style={styles.sheetConfirm}>
            <Text style={{ color: c.gold, fontFamily: fonts.uiMedium, fontSize: 17 }}>בחירת קריאה</Text>
          </Pressable>
        </View>
        {sheet && sheet !== 'recordings' && (
          <WheelPicker key={sheet} items={sheetItems} value={draft} onChange={setDraft} />
        )}
      </BottomSheet>

      <BottomSheet visible={sheet === 'recordings'} onClose={() => setSheet(null)} label="הקלטות לעלייה">
        <View style={{ paddingHorizontal: 20, gap: 10 }}>
          <T style={{ fontFamily: fonts.uiBold, fontSize: 18 }}>הקלטות · {r.portion?.label} · {traditionLabel}</T>
          {recordings.length === 0 && <Muted>אין עדיין הקלטות זמינות לעלייה הזאת.</Muted>}
          {recordings.map((rec) => (
            <Pressable
              key={rec.id}
              onPress={() => {
                setRecording(rec);
                setSheet(null);
              }}
              accessibilityRole="button"
              style={[styles.recRow, { borderColor: rec.id === recording?.id ? c.gold : c.line, backgroundColor: c.bg }]}
            >
              <Icon name="waveform" color={c.gold} />
              <T style={{ flex: 1 }}>{rec.userName}</T>
              <Muted>♥ {rec.likes}</Muted>
            </Pressable>
          ))}
          <Button
            title="העלאת הקלטה לעלייה הזאת"
            icon="upload"
            onPress={() => {
              setSheet(null);
              router.push('/recordings');
            }}
          />
        </View>
      </BottomSheet>
    </View>
  );
}

function Column({ caption, value, onPress, flex = 1 }: { caption: string; value: string; onPress: () => void; flex?: number }) {
  const c = usePrefs().colors;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${caption}: ${value}`} style={[styles.column, { flex }]}>
      <Text style={{ color: c.textMuted, fontFamily: fonts.ui, fontSize: 13 }}>{caption}</Text>
      <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: 17, textAlign: 'center' }} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </Pressable>
  );
}

function Divider() {
  return <View style={{ width: 1, alignSelf: 'stretch', marginVertical: 6, backgroundColor: usePrefs().colors.line }} />;
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  columns: { flexDirection: 'row', alignItems: 'stretch' },
  column: { alignItems: 'center', justifyContent: 'center', gap: 4, minHeight: 56, paddingHorizontal: 2 },
  toolbar: { flexDirection: 'row', gap: 10, paddingVertical: 8, alignItems: 'center' },
  sliderBox: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14,
    borderRadius: radius.pill, borderWidth: 1, minHeight: 56,
  },
  tt: { fontFamily: fonts.scriptureBold },
  toggle: { width: 64, height: 56, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  textBox: { paddingHorizontal: 4, paddingTop: 4, minHeight: 200 },
  sheetHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 8,
  },
  sheetConfirm: { minHeight: minTouch, justifyContent: 'center', paddingHorizontal: 4 },
  recRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 16, padding: 12, minHeight: 56 },
});
