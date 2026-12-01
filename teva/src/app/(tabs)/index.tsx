import { useFocusEffect } from 'expo-router';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../../components/BottomSheet';
import { DedicationFooter } from '../../components/DedicationFooter';
import { FontSizeControl } from '../../components/FontSizeControl';
import { usePinchZoom } from '../../lib/pinch';
import { Player } from '../../components/Player';
import { ScriptureText } from '../../components/ScriptureText';
import { Button, Card, Icon, Muted, T } from '../../components/ui';
import { WheelPicker } from '../../components/WheelPicker';
import { BOOK_OPTIONS, MOADIM, PARASHIYOT, parashiyotOf, type BookId, type TorahBook } from '../../lib/leyning';
import { TRADITIONS, usePrefs, type Tradition } from '../../lib/prefs';
import { useReading } from '../../lib/reading';
import { DEFAULT_DEDICATION, listRecordings, loadDedication, type Dedication, type Recording } from '../../lib/store';
import { wordAt } from '../../lib/timing';
import { fonts } from '../../lib/theme';

type SheetKind = 'tradition' | 'book' | 'moed' | 'aliyah' | null;

export default function ReadingScreen() {
  const { prefs, setPref, colors: c } = usePrefs();
  const r = useReading();
  const pinch = usePinchZoom();
  // A plain tap on the text (a drag scrolls and doesn't count) shows or hides the te'amim.
  const [toast, setToast] = useState<string | null>(null);
  const toggleTaamim = () => {
    const next = !prefs.taamim;
    setPref('taamim', next);
    setToast(next ? 'טעמים מוצגים' : 'טעמים מוסתרים');
    setTimeout(() => setToast(null), 1300);
  };
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [draft, setDraft] = useState<string>('');
  const [dedication, setDedication] = useState<Dedication>(DEFAULT_DEDICATION);


  // Recordings of this aliyah (shown only when there is one), refreshed when the screen is focused.
  const [focusTick, setFocusTick] = useState(0);
  useFocusEffect(
    useCallback(() => {
      loadDedication().then(setDedication);
      setFocusTick((t) => t + 1);
    }, []),
  );
  const recKey = `${r.portionRef}|${r.tradition}|${focusTick}`;
  const [recs, setRecs] = useState<{ key: string; list: Recording[] } | null>(null);
  useEffect(() => {
    let alive = true;
    if (!r.portionRef) return;
    listRecordings({ ref: r.portionRef, tradition: r.tradition }).then((list) => {
      if (alive) setRecs({ key: recKey, list });
    });
    return () => {
      alive = false;
    };
  }, [recKey, r.portionRef, r.tradition]);
  const recording = recs?.key === recKey ? recs.list[0] ?? null : null;

  const player = useAudioPlayer(null, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);
  useEffect(() => {
    player.pause();
    if (recording) player.replace({ uri: recording.audioUrl });
  }, [recording, player]);
  const activeIndex = useMemo(
    () => (recording && (status.playing || status.currentTime > 0) ? wordAt(recording.wordTimings, status.currentTime) : -1),
    [recording, status.playing, status.currentTime],
  );




  const openSheet = (kind: Exclude<SheetKind, null>) => {
    const current = {
      tradition: r.tradition,
      book: r.book,
      moed: r.bookMode === 'moadim' ? r.moed : r.parasha,
      aliyah: r.portion?.key ?? '',
    }[kind];
    setDraft(current);
    setSheet(kind);
  };

  const confirm = () => {
    if (sheet === 'tradition') r.setTradition(draft as Tradition);
    if (sheet === 'book') r.setBook(draft as BookId);
    if (sheet === 'moed') {
      if (r.bookMode === 'moadim') r.setMoed(draft as typeof r.moed);
      else r.setParasha(draft);
    }
    if (sheet === 'aliyah') r.setPortionKey(draft);
    setSheet(null);
  };

  const traditionLabel = TRADITIONS.find((t) => t.id === r.tradition)?.label ?? '';
  const moedLabel =
    r.bookMode === 'moadim' ? MOADIM.find((m) => m.id === r.moed)?.label ?? '' : PARASHIYOT.find((p) => p.name === r.parasha)?.label ?? '';
  const bookLabel = BOOK_OPTIONS.find((b) => b.id === r.book)?.label ?? '';

  const sheetItems: { id: string; label: string }[] =
    sheet === 'tradition'
      ? TRADITIONS.map((t) => ({ id: t.id, label: t.label }))
      : sheet === 'book'
        ? BOOK_OPTIONS
        : sheet === 'moed'
          ? r.bookMode === 'moadim'
            ? MOADIM
            : parashiyotOf(r.book as TorahBook).map((p) => ({ id: p.name, label: p.label }))
          : sheet === 'aliyah'
            ? (r.reading?.portions ?? []).map((p) => ({ id: p.key, label: p.label }))
            : [];
  const sheetTitle = { tradition: 'בחירת מסורת', book: 'בחירת ספר', moed: r.bookMode === 'moadim' ? 'בחירת מועד' : 'בחירת פרשה', aliyah: 'בחירת עלייה' }[sheet ?? 'tradition'];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView style={pinch.style} contentContainerStyle={styles.content} stickyHeaderIndices={[recording ? 2 : 1]} scrollEnabled={!pinch.pinching} {...pinch.handlers}>
        {/* 0: selection card */}
        <Card style={{ paddingHorizontal: 8, paddingVertical: 14 }}>
          <View style={styles.columns}>
            <Column caption="מסורת" value={traditionLabel} onPress={() => openSheet('tradition')} />
            <Divider />
            <Column caption="ספר" value={bookLabel} onPress={() => openSheet('book')} />
            <Divider />
            <Column caption={r.bookMode === 'moadim' ? 'מועד' : 'פרשה'} value={moedLabel} onPress={() => openSheet('moed')} flex={1.4} />
            <Divider />
            <Column caption="עלייה" value={r.portion?.label ?? '—'} onPress={() => openSheet('aliyah')} />
          </View>
          <Muted style={{ textAlign: 'center', marginTop: 10 }}>{r.subtitle}</Muted>
          <Muted style={{ textAlign: 'center', fontSize: 12, marginTop: 2 }}>
            לחיצה על הטקסט {prefs.taamim ? 'מסתירה' : 'מציגה'} את הטעמים
          </Muted>
        </Card>

        {/* only when this aliyah has a recording */}
        {recording && (
          <Player
            title="השמעת הקלטה"
            subtitle={`קורא/ת: ${recording.userName}`}
            enabled
            playing={status.playing}
            currentTime={status.currentTime}
            duration={status.duration}
            onToggle={() => (status.playing ? player.pause() : player.play())}
            onSeek={(s) => player.seekTo(s)}
          />
        )}

        {/* sticky toolbar */}
        <View style={[styles.toolbar, { backgroundColor: c.bg }]}>
          <FontSizeControl />
        </View>

        {/* 2: text */}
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
            <Pressable
              onPress={toggleTaamim}
              accessibilityRole="switch"
              accessibilityState={{ checked: prefs.taamim }}
              accessibilityLabel="טעמים"
              accessibilityHint="לחיצה על הטקסט מציגה או מסתירה את הטעמים"
            >
              <ScriptureText
                fontSize={pinch.fontSize}
                tokens={r.tokens}
                activeIndex={activeIndex}
                onWordPress={
                  recording && recording.wordTimings.length
                    ? (i) => {
                        const t = recording.wordTimings[i];
                        if (t !== undefined) player.seekTo(t).then(() => player.play());
                      }
                    : undefined
                }
              />
            </Pressable>
          )}
          {r.offline && !r.loading && <Muted style={{ textAlign: 'center', marginTop: 12 }}>הטקסט נטען מהזיכרון של המכשיר</Muted>}
        </View>

        <DedicationFooter dedication={dedication} />
      </ScrollView>

      {toast && (
        <View pointerEvents="none" style={[styles.toast, { backgroundColor: c.player }]} accessibilityLiveRegion="polite">
          <Text style={{ color: '#FFFFFF', fontFamily: fonts.uiBold, fontSize: 16 }}>{toast}</Text>
        </View>
      )}

      <BottomSheet visible={sheet !== null} onClose={() => setSheet(null)} label={sheetTitle}>
        <T style={{ fontFamily: fonts.uiBold, fontSize: 19, textAlign: 'center', paddingBottom: 4 }}>{sheetTitle}</T>
        {sheet && <WheelPicker key={sheet} items={sheetItems} value={draft} onChange={setDraft} />}
        <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
          <Button
            title={`בחירת קריאה · ${sheetItems.find((i) => i.id === draft)?.label ?? ''}`}
            icon="check-circle"
            variant="gold"
            onPress={confirm}
            style={{ minHeight: 60 }}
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
  toast: { position: 'absolute', bottom: 24, alignSelf: 'center', paddingHorizontal: 22, paddingVertical: 12, borderRadius: 999 },
  textBox: { paddingHorizontal: 4, paddingTop: 4, minHeight: 200 },
});
