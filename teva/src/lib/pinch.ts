import { useRef, useState } from 'react';
import type { GestureResponderEvent } from 'react-native';
import { usePrefs } from './prefs';
import { FONT_MAX, FONT_MIN } from '../components/FontSizeControl';

type Touch = { pageX: number; pageY: number };
const dist = (a: Touch, b: Touch) => Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);

/**
 * Two-finger pinch to change the text size. While pinching the size follows the fingers (`fontSize`);
 * when the fingers lift it is saved as the app's text size. One-finger scrolling is unaffected.
 */
export function usePinchZoom() {
  const { prefs, setPref } = usePrefs();
  const [live, setLive] = useState<number | null>(null);
  const start = useRef<{ d: number; size: number } | null>(null);
  const clamp = (v: number) => Math.round(Math.max(FONT_MIN, Math.min(FONT_MAX, v)));

  const touches = (e: GestureResponderEvent) => e.nativeEvent.touches as unknown as Touch[];

  const handlers = {
    onTouchStart: (e: GestureResponderEvent) => {
      const t = touches(e);
      if (t.length === 2) start.current = { d: dist(t[0], t[1]), size: prefs.fontSize };
    },
    onTouchMove: (e: GestureResponderEvent) => {
      const t = touches(e);
      if (t.length !== 2) return;
      if (!start.current) start.current = { d: dist(t[0], t[1]), size: prefs.fontSize };
      const s = start.current;
      if (s.d > 0) setLive(clamp(s.size * (dist(t[0], t[1]) / s.d)));
    },
    onTouchEnd: (e: GestureResponderEvent) => {
      if (touches(e).length >= 2) return;
      if (live !== null) setPref('fontSize', live);
      setLive(null);
      start.current = null;
    },
  };
  // Web: stop the browser's own page zoom on this area, so a pinch changes only the text size.
  const style = { touchAction: 'pan-x pan-y' } as object;
  return { fontSize: live ?? prefs.fontSize, pinching: live !== null, handlers, style };
}
