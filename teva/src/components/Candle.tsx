import Svg, { Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

/** A lit memorial candle, drawn so it reads well on both cream and dark backgrounds. */
export function Candle({ size = 34 }: { size?: number }) {
  return (
    <Svg width={size * 0.55} height={size} viewBox="0 0 22 40" accessibilityElementsHidden importantForAccessibility="no">
      <Defs>
        <LinearGradient id="flame" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F6D27A" />
          <Stop offset="1" stopColor="#C8892E" />
        </LinearGradient>
        <LinearGradient id="wax" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#EFE6D3" />
          <Stop offset="0.5" stopColor="#FFFBF2" />
          <Stop offset="1" stopColor="#E3D7BE" />
        </LinearGradient>
      </Defs>
      <Path d="M11 1 C15 6 16 9 16 11.5 C16 14.5 13.8 16.5 11 16.5 C8.2 16.5 6 14.5 6 11.5 C6 8.5 8.5 5.5 11 1 Z" fill="url(#flame)" />
      <Ellipse cx="11" cy="12.5" rx="2" ry="3" fill="#FFF3C4" />
      <Rect x="10.4" y="16" width="1.2" height="3" fill="#5B4A2C" />
      <Rect x="4.5" y="18.5" width="13" height="20.5" rx="2.5" fill="url(#wax)" stroke="#D9CBAE" strokeWidth="0.8" />
    </Svg>
  );
}
