import Slider from '@react-native-community/slider';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../../components/BottomSheet';
import { DedicationFooter } from '../../components/DedicationFooter';
import { ScriptureText } from '../../components/ScriptureText';
import { Button, Card, Icon, Muted, T } from '../../components/ui';
import { WheelPicker } from '../../components/WheelPicker';
import { BOOK_OPTIONS, MOADIM, PARASHIYOT, parashiyotOf, type BookId, type TorahBook } from '../../lib/leyning';
import { TRADITIONS, usePrefs, type Tradition } from '../../lib/prefs';
import { useReading } from '../../lib/reading';
import { DEFAULT_DEDICATION, loadDedication, type Dedication } from '../../lib/store';
import { fonts, minTouch, radius } from '../../lib/theme';

type SheetKind = 'tradition' | 'book' | 'moed' | 'aliyah' | null;

export default function ReadingScreen() {
  const { prefs, setPref, colors: c } = usePrefs();
  const r = useReading();
  const insets = useSafeAreaInsets();
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [draft, setDraft] = useState<string>('');
  const [dedication, setDedication] = useState<Dedication>(DEFAULT_DEDICATION);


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
      <ScrollView contentContainerStyle={[styles.content, r.immersive && { paddingTop: insets.top + 16 }]} stickyHeaderIndices={[1]}>
        {/* 0: selection card (hidden in reading mode; the empty view keeps the sticky index stable) */}
        {r.immersive ? <View /> : (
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
          <Muted style={{ textAlign: 'center', fontSize: 12, marginTop: 2 }}>לחיצה על הטקסט מסתירה את הסרגלים</Muted>
        </Card>
        )}

        {/* 1: sticky toolbar */}
        {r.immersive ? <View /> : (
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
          <Pressable
            onPress={() => setPref('taamim', !prefs.taamim)}
            disabled={!prefs.nikud}
            accessibilityRole="switch"
            accessibilityState={{ checked: prefs.taamim && prefs.nikud, disabled: !prefs.nikud }}
            accessibilityLabel="טעמים"
            style={[
              styles.toggle,
              { backgroundColor: prefs.taamim && prefs.nikud ? c.goldSoft : c.card, borderColor: prefs.taamim && prefs.nikud ? c.gold : c.line, opacity: prefs.nikud ? 1 : 0.45 },
            ]}
          >
            <Text style={{ fontFamily: fonts.textBold, fontSize: 24, color: c.text, lineHeight: 34 }}>{prefs.taamim && prefs.nikud ? 'אָ֑' : 'אָ'}</Text>
            <Text style={{ fontFamily: fonts.ui, fontSize: 11, color: c.textMuted }}>{prefs.taamim && prefs.nikud ? 'טעמים' : 'בלי טעמים'}</Text>
          </Pressable>
        </View>
        )}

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
              onPress={() => r.setImmersive(!r.immersive)}
              accessibilityRole="button"
              accessibilityHint={r.immersive ? 'הצגת הסרגלים' : 'הסתרת הסרגלים לקריאה במסך מלא'}
            >
              <ScriptureText tokens={r.tokens} activeIndex={-1} />
            </Pressable>
          )}
          {r.offline && !r.loading && <Muted style={{ textAlign: 'center', marginTop: 12 }}>הטקסט נטען מהזיכרון של המכשיר</Muted>}
        </View>

        <DedicationFooter dedication={dedication} />
      </ScrollView>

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
  sliderBox: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14,
    borderRadius: radius.pill, borderWidth: 1, minHeight: 56,
  },
  tt: { fontFamily: fonts.scriptureBold },
  toggle: { width: 60, height: 56, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  textBox: { paddingHorizontal: 4, paddingTop: 4, minHeight: 200 },
});
