import * as DocumentPicker from 'expo-document-picker';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenFrame } from '../components/ScreenFrame';
import { ScriptureText } from '../components/ScriptureText';
import { Button, Card, Icon, Muted, SectionTitle, T } from '../components/ui';
import { useAuth } from '../lib/auth';
import { TRADITIONS, usePrefs } from '../lib/prefs';
import { useReading } from '../lib/reading';
import { listRecordings, saveRecording, toggleLike, type Recording } from '../lib/store';
import { fonts, radius } from '../lib/theme';
import { formatTime } from '../lib/timing';
import { portionRefHe } from '../lib/leyning';

type Upload = { uri: string; name: string; mimeType?: string };

export default function RecordingsScreen() {
  const { user, profile } = useAuth();
  const r = useReading();
  const [list, setList] = useState<Recording[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [upload, setUpload] = useState<Upload | null>(null);
  const player = useAudioPlayer(null, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);

  const refresh = useCallback(() => {
    listRecordings({ ref: r.portionRef }).then(setList);
  }, [r.portionRef]);
  useEffect(refresh, [refresh]);

  const play = (rec: Recording) => {
    if (playingId === rec.id) {
      if (status.playing) player.pause();
      else player.play();
      return;
    }
    player.replace({ uri: rec.audioUrl });
    player.play();
    setPlayingId(rec.id);
  };

  const pick = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: 'audio/*', copyToCacheDirectory: true });
    if (res.canceled || !res.assets[0]) return;
    const a = res.assets[0];
    player.pause();
    setPlayingId(null);
    setUpload({ uri: a.uri, name: a.name, mimeType: a.mimeType ?? undefined });
  };

  if (upload) {
    return (
      <SyncScreen
        upload={upload}
        onDone={() => {
          setUpload(null);
          refresh();
        }}
        userName={user ? profile.displayName : 'אני (במכשיר)'}
      />
    );
  }

  const trad = TRADITIONS.find((t) => t.id === r.tradition)?.label;
  return (
    <ScreenFrame title="הקלטות">
      <ScrollView contentContainerStyle={{ padding: 18, gap: 14, paddingBottom: 40 }}>
        <Card style={{ gap: 6 }}>
          <Muted>העלייה הנבחרת</Muted>
          <T style={{ fontFamily: fonts.uiBold, fontSize: 20 }}>
            {r.reading?.title} · {r.portion?.label}
          </T>
          <Muted>{r.portion ? portionRefHe(r.portion) : ''} · מסורת {trad}</Muted>
        </Card>

        <Button title="העלאת הקלטה לעלייה הזאת" icon="upload" onPress={pick} disabled={!r.tokens.length} />
        <Muted style={{ fontSize: 13 }}>
          אחרי בחירת הקובץ מסנכרנים את המילים: מקשיבים ולוחצים על ״הבא״ בתחילת כל מילה. כך המילה הנקראת תודגש בזמן ההשמעה.
          {!user ? ' בלי התחברות ההקלטה נשמרת במכשיר בלבד.' : ''}
        </Muted>

        <SectionTitle>הקלטות זמינות</SectionTitle>
        {list.length === 0 && <Muted>אין עדיין הקלטות זמינות לעלייה הזאת.</Muted>}
        {list.map((rec) => (
          <RecordingRow
            key={rec.id}
            rec={rec}
            active={playingId === rec.id}
            playing={playingId === rec.id && status.playing}
            time={playingId === rec.id ? `${formatTime(status.currentTime)} / ${formatTime(status.duration)}` : ''}
            onPlay={() => play(rec)}
            canLike={!!user && !rec.local}
            onLiked={(liked) => setList((l) => l.map((x) => (x.id === rec.id ? { ...x, likes: x.likes + (liked ? 1 : -1) } : x)))}
          />
        ))}
      </ScrollView>
    </ScreenFrame>
  );
}

function RecordingRow({
  rec, active, playing, time, onPlay, canLike, onLiked,
}: { rec: Recording; active: boolean; playing: boolean; time: string; onPlay: () => void; canLike: boolean; onLiked: (liked: boolean) => void }) {
  const c = usePrefs().colors;
  const [liked, setLiked] = useState(false);
  return (
    <View style={[styles.row, { backgroundColor: c.card, borderColor: active ? c.gold : c.line }]}>
      <Pressable onPress={onPlay} accessibilityRole="button" accessibilityLabel={playing ? 'השהיה' : `השמעת ההקלטה של ${rec.userName}`} style={[styles.play, { backgroundColor: c.gold }]}>
        <Icon name={playing ? 'pause' : 'play'} color="#FFFFFF" size={26} />
      </Pressable>
      <View style={{ flex: 1 }}>
        <T style={{ fontFamily: fonts.uiBold }}>{rec.userName}</T>
        <Muted style={{ fontSize: 13 }}>
          {rec.local ? 'במכשיר בלבד' : rec.refLabel}
          {time ? ` · ${time}` : ''}
          {rec.wordTimings.length ? '' : ' · ללא סנכרון'}
        </Muted>
      </View>
      <Pressable
        disabled={!canLike}
        onPress={async () => {
          const next = await toggleLike(rec).catch(() => liked);
          setLiked(next);
          onLiked(next);
        }}
        accessibilityRole="button"
        accessibilityLabel={`לייק, ${rec.likes}`}
        accessibilityState={{ selected: liked, disabled: !canLike }}
        style={styles.like}
      >
        <Icon name={liked ? 'heart' : 'heart-outline'} color={c.gold} />
        <Text style={{ color: c.textMuted, fontFamily: fonts.uiMedium }}>{rec.likes}</Text>
      </Pressable>
    </View>
  );
}

/** Tap-along word sync: each tap on "הבא" stores the current audio time as the next word's start. */
function SyncScreen({ upload, onDone, userName }: { upload: Upload; onDone: () => void; userName: string }) {
  const { colors: c } = usePrefs();
  const r = useReading();
  const player = useAudioPlayer({ uri: upload.uri }, { updateInterval: 50 });
  const status = useAudioPlayerStatus(player);
  const [timings, setTimings] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const total = r.tokens.length;
  const done = timings.length >= total;

  const tap = () => {
    if (done) return;
    if (!status.playing) player.play();
    setTimings((t) => [...t, status.currentTime]);
  };

  const save = async (withTimings: boolean) => {
    setSaving(true);
    setError(null);
    try {
      player.pause();
      await saveRecording({
        fileUri: upload.uri,
        mimeType: upload.mimeType,
        ref: r.portionRef,
        refLabel: `${r.reading?.title ?? ''} · ${r.portion?.label ?? ''}`,
        tradition: r.tradition,
        wordTimings: withTimings ? timings : [],
        userName,
      });
      onDone();
    } catch {
      setError('ההעלאה נכשלה. בדקו את החיבור ונסו שוב.');
      setSaving(false);
    }
  };

  return (
    <ScreenFrame title="סנכרון מילים">
      <ScrollView contentContainerStyle={{ padding: 18, gap: 14, paddingBottom: 180 }}>
        <Muted>{upload.name}</Muted>
        <T>
          הפעילו את ההקלטה ולחצו ״הבא״ בדיוק כשהקורא מתחיל כל מילה. {timings.length}/{total} מילים.
        </T>
        <ScriptureText tokens={r.tokens} activeIndex={Math.min(timings.length, total - 1)} />
      </ScrollView>
      <View style={[styles.syncBar, { backgroundColor: c.player }]}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            title={status.playing ? 'השהיה' : 'השמעה'}
            icon={status.playing ? 'pause' : 'play'}
            variant="ghost"
            onPress={() => (status.playing ? player.pause() : player.play())}
            style={{ flex: 1 }}
          />
          <Button
            title="מההתחלה"
            icon="restart"
            variant="ghost"
            onPress={() => {
              setTimings([]);
              player.seekTo(0);
            }}
            style={{ flex: 1 }}
          />
        </View>
        {!done ? (
          <Pressable onPress={tap} accessibilityRole="button" accessibilityLabel="המילה הבאה" style={[styles.next, { backgroundColor: c.gold }]}>
            <Text style={{ color: '#FFFFFF', fontFamily: fonts.uiBold, fontSize: 24 }}>הבא</Text>
            <Text style={{ color: '#FFFFFF', fontFamily: fonts.ui, fontSize: 13 }}>{formatTime(status.currentTime)}</Text>
          </Pressable>
        ) : (
          <Button title={saving ? 'מעלים…' : 'שמירת ההקלטה'} icon="check-circle" variant="gold" onPress={() => save(true)} disabled={saving} />
        )}
        {!done && (
          <Pressable onPress={() => save(false)} disabled={saving} accessibilityRole="button" style={{ alignItems: 'center', minHeight: 44, justifyContent: 'center' }}>
            <Text style={{ color: '#BDB4A3', fontFamily: fonts.ui }}>שמירה בלי סנכרון</Text>
          </Pressable>
        )}
        {error && <Text style={{ color: '#F2A497', textAlign: 'center', fontFamily: fonts.ui }}>{error}</Text>}
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: radius.card, padding: 12 },
  play: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  like: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44, minWidth: 44, justifyContent: 'center' },
  syncBar: { position: 'absolute', start: 12, end: 12, bottom: 16, borderRadius: radius.card + 4, padding: 14, gap: 10 },
  next: { minHeight: 72, borderRadius: radius.card, alignItems: 'center', justifyContent: 'center' },
});
