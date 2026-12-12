import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenFrame } from '../components/ScreenFrame';
import { Icon, Muted } from '../components/ui';
import { pollResults } from '../lib/cloud';
import { firebaseEnabled } from '../lib/firebase';
import { useNotices, type Notice } from '../lib/notices';
import { usePrefs } from '../lib/prefs';
import { fonts, radius } from '../lib/theme';

const fmt = (iso: string) => new Date(iso).toLocaleDateString('he-IL', { day: 'numeric', month: 'long' });

export default function NoticesScreen() {
  const { colors: c } = usePrefs();
  const n = useNotices();
  return (
    <ScreenFrame title="הודעות">
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}>
        {n.unread > 0 && (
          <Pressable onPress={n.markAllRead} accessibilityRole="button" style={styles.markAll} hitSlop={6}>
            <Icon name="check-all" size={20} color={c.gold} />
            <Text style={{ color: c.gold, fontFamily: fonts.uiMedium, fontSize: 15 }}>סימון הכול כנקרא</Text>
          </Pressable>
        )}
        {n.notices.length === 0 && (
          <View style={{ alignItems: 'center', gap: 10, marginTop: 60 }}>
            <Icon name="bell-check-outline" size={44} color={c.gold} />
            <Muted style={{ fontSize: 16 }}>אין הודעות חדשות</Muted>
          </View>
        )}
        {n.notices.map((item) => (
          <NoticeCard key={item.id} item={item} />
        ))}
      </ScrollView>
    </ScreenFrame>
  );
}

function NoticeCard({ item }: { item: Notice }) {
  const { colors: c } = usePrefs();
  const n = useNotices();
  const unread = !n.isRead(item.id);
  const voted = n.voteOf(item.id);
  // Results from everyone, once this person has voted (and after each change of vote).
  const [results, setResults] = useState<number[] | null>(null);
  const [round, setRound] = useState(0);
  const optionCount = item.poll?.options.length ?? 0;
  useEffect(() => {
    if (voted === undefined || !optionCount || !firebaseEnabled) return;
    let alive = true;
    pollResults(item.id, optionCount).then((r) => alive && setResults(r));
    return () => {
      alive = false;
    };
  }, [item.id, voted, optionCount, round]);
  const total = results?.reduce((a, b) => a + b, 0) ?? 0;
  return (
    <Pressable
      onPress={() => n.markRead(item.id)}
      style={[styles.card, { backgroundColor: unread ? c.goldSoft : c.card, borderColor: unread ? c.gold : c.line }]}
      accessibilityLabel={`${item.title}${unread ? ', לא נקראה' : ''}`}
    >
      <View style={styles.cardHead}>
        {unread && <View style={[styles.dot, { backgroundColor: c.gold }]} />}
        <Text style={[styles.title, { color: c.text }]}>{item.title}</Text>
        <Pressable onPress={() => n.dismiss(item.id)} accessibilityRole="button" accessibilityLabel="הסרת ההודעה" hitSlop={8}>
          <Icon name="close" size={22} color={c.textMuted} />
        </Pressable>
      </View>
      <Text style={{ color: c.gold, fontFamily: fonts.uiBold, fontSize: 14, textAlign: 'right' }}>
        {item.from} · {fmt(item.date)}
      </Text>
      <Text style={{ color: c.text, fontFamily: fonts.ui, fontSize: 16, lineHeight: 24, textAlign: 'right' }}>{item.body}</Text>

      {item.poll && (
        <View style={[styles.poll, { backgroundColor: c.bg, borderColor: c.line }]} accessibilityRole="radiogroup">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="poll" size={22} color={c.gold} />
            <Text style={{ color: c.text, fontFamily: fonts.uiBold, fontSize: 17 }}>{item.poll.question}</Text>
          </View>
          {item.poll.options.map((opt, i) => {
            const on = voted === i;
            return (
              <Pressable
                key={opt}
                onPress={() => n.vote(item.id, i)?.then(() => setRound((x) => x + 1))}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                style={({ pressed }) => [
                  styles.option,
                  { backgroundColor: on ? c.goldSoft : c.card, borderColor: on ? c.gold : c.line, opacity: pressed ? 0.7 : 1 },
                ]}
              >
                {results && total > 0 && (
                  <View
                    pointerEvents="none"
                    style={[styles.bar, { width: `${(results[i] / total) * 100}%`, backgroundColor: c.goldSoft }]}
                  />
                )}
                <Icon name={on ? 'radiobox-marked' : 'radiobox-blank'} size={22} color={on ? c.gold : c.textMuted} />
                <Text style={{ flex: 1, color: c.text, fontFamily: on ? fonts.uiBold : fonts.uiMedium, fontSize: 16, textAlign: 'right' }}>
                  {opt}
                </Text>
                {results && total > 0 && (
                  <Text style={{ color: c.textMuted, fontFamily: fonts.uiBold, fontSize: 14 }}>
                    {Math.round((results[i] / total) * 100)}%
                  </Text>
                )}
              </Pressable>
            );
          })}
          <Muted style={{ fontSize: 13, textAlign: 'right' }}>
            {voted === undefined
              ? 'התוצאות יוצגו אחרי ההצבעה.'
              : results && total > 0
                ? `תודה! הצביעו ${total} · אפשר לשנות את הבחירה בכל עת.`
                : 'תודה! הבחירה שלך נשמרה. אפשר לשנות אותה בכל עת.'}
          </Muted>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  markAll: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  card: { borderWidth: 1, borderRadius: radius.card + 4, padding: 18, gap: 8 },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 9 },
  title: { flex: 1, fontFamily: fonts.uiBold, fontSize: 20, lineHeight: 28, textAlign: 'right' },
  poll: { borderWidth: 1, borderRadius: radius.card, padding: 14, gap: 10, marginTop: 6 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    minHeight: 50,
    overflow: 'hidden',
  },
  bar: { position: 'absolute', top: 0, bottom: 0, right: 0 },
});
