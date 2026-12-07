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
import { BOOK_OPTIONS, MOADIM, PARASHIYOT, parashiyotOf, type BookId, type TorahBook } from '../../lib/leyning';
import { TRADITIONS, usePrefs, type Tradition } from '../../lib/prefs';
import { useReading } from '../../lib/reading';
import { DEFAULT_DEDICATION, loadDedication, type Dedication } from '../../lib/store';
import { fonts } from '../../lib/theme';
import { TextSkeleton } from '../../components/Loader';
import { useAudio } from '../../lib/audio';
import { getRecording, pickRecording, type Recording } from '../../lib/recordings';

type SheetKind = 'tradition' | 'reading' | null;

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
  // The book tab shown in the reading picker (starts on the current book).
  const [pickBook, setPickBook] = useState<BookId>('Genesis');
  const [dedication, setDedication] = useState<Dedication>(DEFAULT_DEDICATION);

  // The user's own recording of the selected reading, if they added one.
  const recRef = r.portionRef;
  const [rec, setRec] = useState<{ ref: string; value: Recording | null } | null>(null);
  const recording = rec?.ref === recRef ? rec.value : null;
  const audio = useAudio();
  // Built when called (moedLabel is defined further down).
  const trackTitle = () => `${moedLabel}${r.portion?.label && r.portion.label !== moedLabel ? ` · ${r.portion.label}` : ''}`;
  const playRecording = (value: Recording, autoplay: boolean) =>
    audio.open({ ref: recRef, title: trackTitle(), recording: value }, autoplay);
  useEffect(() => {
    let alive = true;
    getRecording(recRef).then((value) => alive && setRec({ ref: recRef, value }));
    return () => {
      alive = false;
    };
  }, [recRef, audio.changes]);
  const addRecording = async () => {
    try {
      const value = await pickRecording(recRef);
      if (!value) return;
      setRec({ ref: recRef, value });
      audio.changed();
      playRecording(value, true);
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
    setPickBook(r.book);
    setSheet(kind);
  };
  const pickReading = (id: string) => {
    if (pickBook === 'moadim') {
      r.setBook('moadim');
      r.setMoed(id as typeof r.moed);
    } else r.openParasha(id);
    setSheet(null);
  };
  const thisWeek = (r.shabbatot[0]?.event as { parsha?: string[] } | undefined)?.parsha?.[0];

  const traditionLabel = TRADITIONS.find((t) => t.id === r.tradition)?.label ?? '';
  const moedLabel =
    r.bookMode === 'moadim'
      ? (MOADIM.find((m) => m.id === r.moed)?.label ?? '')
      : (PARASHIYOT.find((p) => p.name === r.parasha)?.label ?? '');
  const bookLabel = BOOK_OPTIONS.find((b) => b.id === r.book)?.label ?? '';

  const readingItems: { id: string; label: string }[] =
    pickBook === 'moadim' ? MOADIM : parashiyotOf(pickBook as TorahBook).map((p) => ({ id: p.name, label: p.label }));
  const currentId = r.bookMode === 'moadim' ? r.moed : r.parasha;
  const portions = r.reading?.portions ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView
        style={pinch.style}
        contentContainerStyle={styles.content}
        stickyHeaderIndices={[1]}
        scrollEnabled={!pinch.pinching}
        {...pinch.handlers}
      >
        {/* 0: selection card */}
        <Card style={{ paddingHorizontal: 14, paddingVertical: 16 }}>
          <View style={styles.cardTop}>
            <Pressable
              onPress={() => openSheet('tradition')}
              accessibilityRole="button"
              accessibilityLabel={`מסורת: ${traditionLabel}, שינוי`}
              style={({ pressed }) => [styles.tradPill, { borderColor: c.line, backgroundColor: c.bg, opacity: pressed ? 0.7 : 1 }]}
            >
              <Icon name="account-group-outline" size={16} color={c.gold} />
              <Text style={{ color: c.text, fontFamily: fonts.uiMedium, fontSize: 14 }}>{traditionLabel}</Text>
              <Icon name="chevron-down" size={16} color={c.textMuted} />
            </Pressable>
            <Text style={{ color: c.textMuted, fontFamily: fonts.uiMedium, fontSize: 13 }}>{bookLabel}</Text>
          </View>

          <Pressable
            onPress={() => openSheet('reading')}
            accessibilityRole="button"
            accessibilityLabel={`${r.bookMode === 'moadim' ? 'מועד' : 'פרשה'}: ${moedLabel}, בחירת קריאה אחרת`}
            style={({ pressed }) => [styles.titleBtn, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Text style={{ color: c.textMuted, fontFamily: fonts.uiMedium, fontSize: 13 }}>
              {r.bookMode === 'moadim' ? 'קריאת המועד' : r.parasha === thisWeek ? 'פרשת השבוע' : 'פרשת'}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={[styles.title, { color: c.text }]} numberOfLines={1} adjustsFontSizeToFit>
                {moedLabel}
              </Text>
              <View style={[styles.titleChevron, { backgroundColor: c.goldSoft }]}>
                <Icon name="chevron-down" size={20} color={c.gold} />
              </View>
            </View>
          </Pressable>
          <Muted style={{ textAlign: 'center', marginTop: 2 }}>{r.subtitle}</Muted>

          {portions.length > 0 && (
            <View style={styles.aliyot} accessibilityRole="radiogroup" accessibilityLabel="עלייה">
              {portions.map((p) => {
                const on = p.key === r.portion?.key;
                return (
                  <Pressable
                    key={p.key}
                    onPress={() => r.setPortionKey(p.key)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    hitSlop={4}
                    style={({ pressed }) => [
                      styles.aliyah,
                      { backgroundColor: on ? c.gold : 'transparent', borderColor: on ? c.gold : c.line, opacity: pressed ? 0.7 : 1 },
                    ]}
                  >
                    <Text style={{ color: on ? '#FFFFFF' : c.text, fontFamily: on ? fonts.uiBold : fonts.uiMedium, fontSize: 15 }}>
                      {p.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
          <Pressable
            onPress={() => (recording ? playRecording(recording, true) : addRecording())}
            accessibilityRole="button"
            accessibilityHint={recording ? 'פותח נגן עם ההקלטה של הקריאה הזו' : 'בחירת קובץ שמע מהמכשיר'}
            style={({ pressed }) => [
              styles.listen,
              {
                backgroundColor: recording ? c.active : c.goldSoft,
                borderColor: recording ? c.active : c.line,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Icon name={recording ? 'play-circle' : 'upload'} size={20} color={recording ? '#FFFFFF' : c.active} />
            <Text style={{ color: recording ? '#FFFFFF' : c.active, fontFamily: fonts.uiBold, fontSize: 15 }}>
              {recording ? 'השמעת ההקלטה' : 'העלאת הקלטה'}
              {r.portion?.label ? ` · ${r.portion.label}` : ''}
            </Text>
          </Pressable>
          <Muted style={{ textAlign: 'center', fontSize: 12, marginTop: 10 }}>
            לחיצה על הטקסט {prefs.taamim ? 'מסתירה' : 'מציגה'} את הטעמים · לחיצה ארוכה על פסוק מסבירה אותו
          </Muted>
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
              <ScriptureText fontSize={pinch.fontSize} tokens={r.tokens} activeIndex={-1} onVerseLongPress={setExplainAt} />
            </Pressable>
          )}
          {r.offline && !r.loading && <Muted style={{ textAlign: 'center', marginTop: 12 }}>הטקסט נטען מהזיכרון של המכשיר</Muted>}
        </View>

        <DedicationFooter dedication={dedication} />
      </ScrollView>

      <ExplainSheet verses={r.verses} index={explainAt} onIndex={setExplainAt} onClose={() => setExplainAt(null)} />

      {toast && (
        <View pointerEvents="none" style={[styles.toast, { backgroundColor: c.player }]} accessibilityLiveRegion="polite">
          <Text style={{ color: '#FFFFFF', fontFamily: fonts.uiBold, fontSize: 16 }}>{toast}</Text>
        </View>
      )}

      <BottomSheet visible={sheet === 'reading'} onClose={() => setSheet(null)} label="בחירת קריאה" maxHeightRatio={0.85}>
        <T style={styles.sheetTitle}>בחירת קריאה</T>
        <View style={styles.bookTabs}>
          {BOOK_OPTIONS.map((b) => {
            const on = b.id === pickBook;
            return (
              <Pressable
                key={b.id}
                onPress={() => setPickBook(b.id)}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                style={[styles.bookTab, { backgroundColor: on ? c.text : c.card, borderColor: on ? c.text : c.line }]}
              >
                <Text style={{ color: on ? c.bg : c.text, fontFamily: fonts.uiBold, fontSize: 15 }}>{b.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <ScrollView contentContainerStyle={styles.grid}>
          {readingItems.map((it) => {
            const on = it.id === currentId && pickBook === r.book;
            const week = it.id === thisWeek;
            return (
              <Pressable
                key={it.id}
                onPress={() => pickReading(it.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${it.label}${week ? ', פרשת השבוע' : ''}`}
                style={({ pressed }) => [
                  styles.cell,
                  { backgroundColor: on ? c.gold : c.card, borderColor: on ? c.gold : week ? c.gold : c.line, opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Text
                  style={{ color: on ? '#FFFFFF' : c.text, fontFamily: fonts.scriptureBold, fontSize: 19, textAlign: 'center' }}
                  numberOfLines={2}
                >
                  {it.label}
                </Text>
                {week && <Text style={{ color: on ? '#FFFFFF' : c.gold, fontFamily: fonts.uiBold, fontSize: 11 }}>השבוע</Text>}
              </Pressable>
            );
          })}
        </ScrollView>
      </BottomSheet>

      <BottomSheet visible={sheet === 'tradition'} onClose={() => setSheet(null)} label="בחירת מסורת">
        <T style={styles.sheetTitle}>מסורת הקריאה</T>
        <View style={{ paddingHorizontal: 20, gap: 10, paddingBottom: 8 }}>
          {TRADITIONS.map((t) => {
            const on = t.id === r.tradition;
            return (
              <Pressable
                key={t.id}
                onPress={() => {
                  r.setTradition(t.id);
                  setSheet(null);
                }}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                style={({ pressed }) => [
                  styles.tradRow,
                  { backgroundColor: on ? c.goldSoft : c.card, borderColor: on ? c.gold : c.line, opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: 17, textAlign: 'right' }}>{t.label}</Text>
                  <Text style={{ color: c.textMuted, fontFamily: fonts.ui, fontSize: 13, textAlign: 'right' }}>מנהג {t.community}</Text>
                </View>
                <Icon name={on ? 'check-circle' : 'circle-outline'} size={24} color={on ? c.gold : c.line} />
              </Pressable>
            );
          })}
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tradPill: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, minHeight: 36 },
  titleBtn: { alignItems: 'center', gap: 2, marginTop: 6, paddingVertical: 4 },
  title: { fontFamily: fonts.scriptureBold, fontSize: 38, textAlign: 'center', flexShrink: 1 },
  titleChevron: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  aliyot: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 14 },
  aliyah: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center' },
  sheetTitle: { fontFamily: fonts.uiBold, fontSize: 19, textAlign: 'center', paddingBottom: 10 },
  bookTabs: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, paddingHorizontal: 20, paddingBottom: 14 },
  bookTab: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, minHeight: 38, justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 20, paddingBottom: 16 },
  cell: {
    width: '30%',
    flexGrow: 1,
    minHeight: 64,
    borderWidth: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    gap: 2,
  },
  tradRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 16, padding: 14 },
  listen: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'center',
    marginTop: 12,
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: 999,
    borderWidth: 1,
  },
  toolbar: { flexDirection: 'row', gap: 10, paddingVertical: 8, alignItems: 'center' },
  toast: { position: 'absolute', bottom: 24, alignSelf: 'center', paddingHorizontal: 22, paddingVertical: 12, borderRadius: 999 },
  textBox: { paddingHorizontal: 4, paddingTop: 4, minHeight: 200 },
});
