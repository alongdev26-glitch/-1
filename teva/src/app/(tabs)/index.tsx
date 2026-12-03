import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../../components/BottomSheet';
import { DedicationFooter } from '../../components/DedicationFooter';
import { FontSizeControl } from '../../components/FontSizeControl';
import { usePinchZoom } from '../../lib/pinch';
import { ExplainSheet } from '../../components/ExplainSheet';
import { ScriptureText, verseAtEvent } from '../../components/ScriptureText';
import { Button, Card, Icon, Muted, T } from '../../components/ui';
import { WheelPicker } from '../../components/WheelPicker';
import { BOOK_OPTIONS, MOADIM, PARASHIYOT, parashiyotOf, type BookId, type TorahBook } from '../../lib/leyning';
import { TRADITIONS, usePrefs, type Tradition } from '../../lib/prefs';
import { useReading } from '../../lib/reading';
import { DEFAULT_DEDICATION, loadDedication, type Dedication } from '../../lib/store';
import { fonts } from '../../lib/theme';
import { TextSkeleton } from '../../components/Loader';
import { RecordingSheet } from '../../components/RecordingSheet';
import { getRecording, pickRecording, removeRecording, type Recording } from '../../lib/recordings';

type SheetKind = 'tradition' | 'book' | 'moed' | 'aliyah' | null;

export default function ReadingScreen() {
  const { prefs, setPref, colors: c } = usePrefs();
  const r = useReading();
  const pinch = usePinchZoom();
  // A plain tap on the text (a drag scrolls and doesn't count) shows or hides the te'amim.
  const [toast, setToast] = useState<string | null>(null);
  const [explainAt, setExplainAt] = useState<number | null>(null);
  const toggleTaamim = () => {
    const next = !prefs.taamim;
    setPref('taamim', next);
    setToast(next ? 'טעמים מוצגים' : 'טעמים מוסתרים');
    setTimeout(() => setToast(null), 1300);
  };
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [draft, setDraft] = useState<string>('');
  const [dedication, setDedication] = useState<Dedication>(DEFAULT_DEDICATION);

  // The user's own recording of the selected reading, if they added one.
  const recRef = r.portionRef;
  const [rec, setRec] = useState<{ ref: string; value: Recording | null } | null>(null);
  const recording = rec?.ref === recRef ? rec.value : null;
  const [playerOpen, setPlayerOpen] = useState(false);
  useEffect(() => {
    let alive = true;
    getRecording(recRef).then((value) => alive && setRec({ ref: recRef, value }));
    return () => {
      alive = false;
    };
  }, [recRef]);
  const addRecording = async () => {
    try {
      const value = await pickRecording(recRef);
      if (!value) return;
      setRec({ ref: recRef, value });
      setPlayerOpen(true);
    } catch {
      setToast('לא הצלחנו לשמור את ההקלטה');
      setTimeout(() => setToast(null), 1800);
    }
  };


  useFocusEffect(
    useCallback(() => {
      loadDedication().then(setDedication);
    }, []),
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
      <ScrollView style={pinch.style} contentContainerStyle={styles.content} stickyHeaderIndices={[1]} scrollEnabled={!pinch.pinching} {...pinch.handlers}>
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
            לחיצה על הטקסט {prefs.taamim ? 'מסתירה' : 'מציגה'} את הטעמים · לחיצה ארוכה על פסוק מסבירה אותו
          </Muted>
          <Pressable
            onPress={() => (recording ? setPlayerOpen(true) : addRecording())}
            accessibilityRole="button"
            accessibilityHint={recording ? 'פותח נגן עם ההקלטה של הקריאה הזו' : 'בחירת קובץ שמע מהמכשיר'}
            style={({ pressed }) => [styles.listen, { backgroundColor: recording ? c.active : c.goldSoft, borderColor: recording ? c.active : c.line, opacity: pressed ? 0.7 : 1 }]}
          >
            <Icon name={recording ? 'play-circle' : 'upload'} size={20} color={recording ? '#FFFFFF' : c.active} />
            <Text style={{ color: recording ? '#FFFFFF' : c.active, fontFamily: fonts.uiBold, fontSize: 15 }}>
              {recording ? 'השמעת ההקלטה' : 'העלאת הקלטה'}
              {r.portion?.label ? ` · ${r.portion.label}` : ''}
            </Text>
          </Pressable>
        </Card>

        {/* sticky toolbar */}
        <View style={[styles.toolbar, { backgroundColor: c.bg }]}>
          <FontSizeControl />
        </View>

        {/* 2: text */}
        <View style={styles.textBox}>
          {r.loading && <TextSkeleton lines={10} lineHeight={30} label="טוענים את הפרשה…" />}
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
              onLongPress={(e) => {
                const vi = verseAtEvent(e);
                if (vi !== null) setExplainAt(vi);
              }}
              delayLongPress={450}
              accessibilityRole="switch"
              accessibilityState={{ checked: prefs.taamim }}
              accessibilityLabel="טעמים"
              accessibilityHint="לחיצה על הטקסט מציגה או מסתירה את הטעמים"
            >
              <ScriptureText
                fontSize={pinch.fontSize}
                tokens={r.tokens}
                activeIndex={-1}
                onVerseLongPress={setExplainAt}
              />
            </Pressable>
          )}
          {r.offline && !r.loading && <Muted style={{ textAlign: 'center', marginTop: 12 }}>הטקסט נטען מהזיכרון של המכשיר</Muted>}
        </View>

        <DedicationFooter dedication={dedication} />
      </ScrollView>

      <RecordingSheet
        visible={playerOpen && !!recording}
        title={`${moedLabel}${r.portion?.label ? ` · ${r.portion.label}` : ''}`}
        recording={recording}
        onClose={() => setPlayerOpen(false)}
        onReplace={addRecording}
        onRemove={async () => {
          await removeRecording(recRef);
          setRec({ ref: recRef, value: null });
          setPlayerOpen(false);
        }}
      />

      <ExplainSheet verses={r.verses} index={explainAt} onIndex={setExplainAt} onClose={() => setExplainAt(null)} />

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
  listen: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, alignSelf: 'center', marginTop: 12, minHeight: 44, paddingHorizontal: 18, borderRadius: 999, borderWidth: 1 },
  toolbar: { flexDirection: 'row', gap: 10, paddingVertical: 8, alignItems: 'center' },
  toast: { position: 'absolute', bottom: 24, alignSelf: 'center', paddingHorizontal: 22, paddingVertical: 12, borderRadius: 999 },
  textBox: { paddingHorizontal: 4, paddingTop: 4, minHeight: 200 },
});
