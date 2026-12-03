import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, type AudioPlayer, type AudioStatus } from 'expo-audio';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { playableUri, type Recording } from './recordings';

// One audio player for the whole app, so a recording keeps playing when its sheet is closed, when the
// user moves to another screen, and (on phones) when the app goes to the background.

export type Track = { ref: string; title: string; recording: Recording };

type Ctx = {
  track: Track | null;
  player: AudioPlayer;
  status: AudioStatus;
  /** Null while the file is being opened, false if it could not be opened. */
  ready: boolean | null;
  sheetOpen: boolean;
  openSheet: () => void;
  closeSheet: () => void;
  /** Load a recording (if it isn't the current one) and show the player. */
  open: (t: Track, autoplay?: boolean) => void;
  toggle: () => void;
  seek: (sec: number) => void;
  /** Stop and clear the current track (e.g. after deleting it). */
  stop: () => void;
  /** Goes up whenever a recording is added, replaced or deleted, so screens can reload theirs. */
  changes: number;
  changed: () => void;
};

const PLAYER_OPTIONS = { updateInterval: 250 };

const AudioContext = createContext<Ctx | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const [track, setTrack] = useState<Track | null>(null);
  const [src, setSrc] = useState<{ for: Recording; uri: string | null } | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [changes, setChanges] = useState(0);
  const autoplayFor = useRef<Recording | null>(null);
  const uri = track && src?.for === track.recording ? src.uri : undefined;
  // One player for the app's lifetime; new files are swapped in with replace() so the player (and what
  // it is playing) never gets torn down by a re-render.
  const player = useAudioPlayer(null, PLAYER_OPTIONS);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!track) return;
    let alive = true;
    playableUri(track.recording)
      .then((u) => alive && setSrc({ for: track.recording, uri: u }))
      .catch(() => alive && setSrc({ for: track.recording, uri: null }));
    return () => {
      alive = false;
    };
  }, [track]);

  useEffect(() => {
    if (!uri) return;
    player.replace({ uri });
    if (track && autoplayFor.current === track.recording) {
      autoplayFor.current = null;
      player.play();
    }
    // Only a new file should reload the player.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uri, player]);

  // Start playing once the new file is loaded, if that was asked for (and play() above was too early).
  useEffect(() => {
    if (status.isLoaded && track && autoplayFor.current === track.recording) {
      autoplayFor.current = null;
      player.play();
    }
  }, [status.isLoaded, track, player]);

  // Lock-screen / notification controls on phones.
  useEffect(() => {
    if (Platform.OS === 'web' || !track || !status.isLoaded) return;
    try {
      player.setActiveForLockScreen(true, { title: track.title, artist: 'בעל קורא' });
    } catch {
      // Not supported on this device.
    }
  }, [player, track, status.isLoaded]);

  const value = useMemo<Ctx>(() => {
    const duration = status.duration || 0;
    return {
      track,
      player,
      status,
      ready: uri === null ? false : uri && status.isLoaded ? true : null,
      sheetOpen,
      openSheet: () => setSheetOpen(true),
      closeSheet: () => setSheetOpen(false),
      open: (t, autoplay = false) => {
        if (!track || track.ref !== t.ref || track.recording.uri !== t.recording.uri) {
          player.pause();
          setTrack(t);
          autoplayFor.current = autoplay ? t.recording : null;
        } else if (autoplay && !status.playing) player.play();
        setSheetOpen(true);
      },
      toggle: () => {
        if (status.playing) player.pause();
        else {
          if (duration > 0 && status.currentTime >= duration - 0.3) player.seekTo(0);
          player.play();
        }
      },
      seek: (sec) => player.seekTo(Math.max(0, Math.min(duration || sec, sec))),
      stop: () => {
        player.pause();
        try {
          player.clearLockScreenControls();
        } catch {
          // Nothing was on the lock screen.
        }
        setTrack(null);
        setSheetOpen(false);
      },
      changes,
      changed: () => setChanges((n) => n + 1),
    };
  }, [track, player, status, uri, sheetOpen, changes]);

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
}

export function useAudio() {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error('useAudio outside AudioProvider');
  return ctx;
}
