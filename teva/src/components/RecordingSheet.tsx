import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from "expo-audio";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { usePrefs } from "../lib/prefs";
import { playableUri, type Recording } from "../lib/recordings";
import { fonts, radius } from "../lib/theme";
import { BottomSheet } from "./BottomSheet";
import { Dots } from "./Loader";
import { Icon, Muted } from "./ui";

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

type Props = {
  visible: boolean;
  title: string;
  recording: Recording | null;
  onClose: () => void;
  onReplace: () => void;
  onRemove: () => void;
};

/** A sheet that plays the recording the user attached to this reading. */
export function RecordingSheet({
  visible,
  title,
  recording,
  onClose,
  onReplace,
  onRemove,
}: Props) {
  const { colors: c } = usePrefs();
  const [src, setSrc] = useState<{ for: Recording; uri: string | null } | null>(
    null,
  );
  const uri = src && src.for === recording ? src.uri : undefined;
  const player = useAudioPlayer(uri ?? null, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);
  const [trackWidth, setTrackWidth] = useState(1);
  // Delete asks once; the ask resets with each opening of the sheet.
  const [confirmFor, setConfirmFor] = useState<Recording | null>(null);
  const confirmDelete = visible && !!recording && confirmFor === recording;

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!recording) return;
    let alive = true;
    playableUri(recording)
      .then((u) => alive && setSrc({ for: recording, uri: u }))
      .catch(() => alive && setSrc({ for: recording, uri: null }));
    return () => {
      alive = false;
    };
  }, [recording]);

  // Stop when the sheet closes.
  useEffect(() => {
    if (!visible) player.pause();
  }, [visible, player]);

  const duration = status.duration || 0;
  const time = status.currentTime || 0;
  const progress = duration > 0 ? Math.min(1, time / duration) : 0;
  const ready = !!uri && status.isLoaded;

  const toggle = () => {
    if (status.playing) player.pause();
    else {
      if (duration > 0 && time >= duration - 0.3) player.seekTo(0);
      player.play();
    }
  };
  const skip = (d: number) =>
    player.seekTo(Math.max(0, Math.min(duration, time + d)));

  return (
    <BottomSheet
      visible={visible}
      onClose={() => {
        setConfirmFor(null);
        onClose();
      }}
      label="השמעת ההקלטה"
    >
      <View style={{ paddingHorizontal: 22, paddingBottom: 26, gap: 16 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Icon name="headphones" size={22} color={c.gold} />
          <Text
            style={{
              color: c.text,
              fontFamily: fonts.uiBold,
              fontSize: 20,
              flex: 1,
              textAlign: "right",
            }}
            numberOfLines={1}
          >
            {title}
          </Text>
        </View>

        <View style={[styles.player, { backgroundColor: c.player }]}>
          <Text style={styles.name} numberOfLines={1}>
            {recording?.name ?? ""}
          </Text>

          {uri === null ? (
            <Text style={styles.sub}>
              לא הצלחנו לפתוח את ההקלטה. נסו להעלות אותה שוב.
            </Text>
          ) : !ready ? (
            <View style={{ alignItems: "center", paddingVertical: 18 }}>
              <Dots />
            </View>
          ) : (
            <>
              <View style={styles.controls}>
                <Pressable
                  onPress={() => skip(10)}
                  accessibilityRole="button"
                  accessibilityLabel="קדימה 10 שניות"
                  style={styles.skip}
                >
                  <Icon name="fast-forward-10" size={30} color="#FFFFFF" />
                </Pressable>
                <Pressable
                  onPress={toggle}
                  accessibilityRole="button"
                  accessibilityLabel={status.playing ? "השהיה" : "השמעה"}
                  style={[styles.play, { backgroundColor: c.gold }]}
                >
                  <Icon
                    name={status.playing ? "pause" : "play"}
                    size={40}
                    color="#FFFFFF"
                  />
                </Pressable>
                <Pressable
                  onPress={() => skip(-10)}
                  accessibilityRole="button"
                  accessibilityLabel="אחורה 10 שניות"
                  style={styles.skip}
                >
                  <Icon name="rewind-10" size={30} color="#FFFFFF" />
                </Pressable>
              </View>

              <View style={styles.progressRow}>
                <Text style={styles.time}>{formatTime(time)}</Text>
                <Pressable
                  style={styles.trackHit}
                  onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
                  onPress={(e) => {
                    // The bar fills from the right (RTL), so measure from the right edge.
                    const fromRight = 1 - e.nativeEvent.locationX / trackWidth;
                    player.seekTo(
                      Math.max(0, Math.min(1, fromRight)) * duration,
                    );
                  }}
                  accessibilityRole="adjustable"
                  accessibilityLabel="מיקום בהקלטה"
                  accessibilityValue={{
                    min: 0,
                    max: Math.round(duration),
                    now: Math.round(time),
                  }}
                >
                  <View style={styles.track}>
                    <View
                      style={[
                        styles.fill,
                        {
                          width: `${progress * 100}%`,
                          backgroundColor: c.gold,
                        },
                      ]}
                    />
                  </View>
                </Pressable>
                <Text style={styles.time}>{formatTime(duration)}</Text>
              </View>
            </>
          )}
        </View>

        <View style={{ flexDirection: "row", gap: 10 }}>
          <Pressable
            onPress={onReplace}
            accessibilityRole="button"
            style={[
              styles.action,
              { borderColor: c.line, backgroundColor: c.goldSoft },
            ]}
          >
            <Icon name="file-replace-outline" size={20} color={c.active} />
            <Text
              style={{
                color: c.active,
                fontFamily: fonts.uiBold,
                fontSize: 15,
              }}
            >
              החלפת הקלטה
            </Text>
          </Pressable>
          <Pressable
            onPress={() =>
              confirmDelete ? onRemove() : setConfirmFor(recording)
            }
            accessibilityRole="button"
            style={[
              styles.action,
              { borderColor: confirmDelete ? c.danger : c.line },
            ]}
          >
            <Icon name="trash-can-outline" size={20} color={c.danger} />
            <Text
              style={{
                color: c.danger,
                fontFamily: fonts.uiBold,
                fontSize: 15,
              }}
            >
              {confirmDelete ? "למחוק? לחצו שוב" : "מחיקה"}
            </Text>
          </Pressable>
        </View>
        <Muted style={{ textAlign: "center", fontSize: 13 }}>
          ההקלטה שמורה רק במכשיר הזה.
        </Muted>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  player: {
    borderRadius: radius.card + 6,
    paddingVertical: 18,
    paddingHorizontal: 18,
    gap: 14,
  },
  name: {
    color: "#FFFFFF",
    fontFamily: fonts.uiBold,
    fontSize: 17,
    textAlign: "center",
  },
  sub: {
    color: "#BDB4A3",
    fontFamily: fonts.ui,
    fontSize: 14,
    textAlign: "center",
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 28,
  },
  play: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  skip: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  time: {
    color: "#BDB4A3",
    fontFamily: fonts.ui,
    fontSize: 12,
    minWidth: 36,
    textAlign: "center",
  },
  trackHit: { flex: 1, height: 28, justifyContent: "center" },
  track: {
    height: 5,
    borderRadius: 3,
    backgroundColor: "#4A4337",
    overflow: "hidden",
    flexDirection: "row",
  },
  fill: { height: 5, borderRadius: 3 },
  action: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 48,
    borderRadius: 999,
    borderWidth: 1,
  },
});
