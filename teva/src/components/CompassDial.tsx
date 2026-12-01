import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, Line, Path, Polygon, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { usePrefs } from '../lib/prefs';
import { fonts } from '../lib/theme';
import { Icon } from './ui';

const rad = (d: number) => (d * Math.PI) / 180;

type Props = {
  size: number;
  /** Direction of the Kotel relative to the top of the phone, degrees clockwise. */
  rel: number;
  /** Direction of north relative to the top of the phone; the dial ring turns with it. */
  northRel: number;
  aligned: boolean;
  label: string;
};

/**
 * Engraved brass-style compass: double outer ring with fine ticks, inner circles, N/E/S/W that turn
 * with the phone, a needle through the centre to a glowing gold point on the ring, and a small
 * Western Wall mark beside it.
 */
export function CompassDial({ size, rel, northRel, aligned, label }: Props) {
  const { colors: c, isDark } = usePrefs();
  const r = size / 2;
  const outer = r - 30; // room outside the ring for the wall mark
  const ink = aligned ? c.active : c.gold;
  const at = (angle: number, radius: number) => ({ x: r + radius * Math.sin(rad(angle)), y: r - radius * Math.cos(rad(angle)) });

  const dotR = outer - 13;
  const dot = at(rel, dotR);
  const wall = at(rel, outer + 18);
  const tip = at(rel, dotR - 22);
  const tail = at(rel + 180, outer * 0.52);
  const side1 = at(rel + 90, 4.5);
  const side2 = at(rel - 90, 4.5);
  const centerR = outer * 0.34;

  const ticks = Array.from({ length: 72 }, (_, i) => {
    const deg = i * 5;
    const cardinal = deg % 90 === 0;
    const major = deg % 15 === 0;
    const r1 = outer - 9;
    const r2 = outer - (cardinal ? 30 : major ? 21 : 15);
    const a = at(deg, r1);
    const b = at(deg, r2);
    return (
      <Line
        key={deg}
        x1={a.x}
        y1={a.y}
        x2={b.x}
        y2={b.y}
        stroke={ink}
        strokeWidth={cardinal ? 2.6 : major ? 1.6 : 1}
        strokeOpacity={cardinal ? 1 : major ? 0.85 : 0.55}
        strokeLinecap="round"
      />
    );
  });

  const letters: [string, number][] = [['N', 0], ['E', 90], ['S', 180], ['W', 270]];
  const letterR = outer * 0.66;

  return (
    <View style={{ width: size, height: size, alignSelf: 'center' }} accessible accessibilityLabel={label}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id="face" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={c.card} />
            <Stop offset="0.75" stopColor={c.card} />
            <Stop offset="1" stopColor={c.goldSoft} />
          </RadialGradient>
          <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
            <Stop offset="0.85" stopColor={isDark ? '#000000' : '#8A6A2A'} stopOpacity={isDark ? 0.35 : 0.14} />
            <Stop offset="1" stopColor={isDark ? '#000000' : '#8A6A2A'} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#F6D27A" stopOpacity={0.9} />
            <Stop offset="0.55" stopColor="#E9BE5C" stopOpacity={0.35} />
            <Stop offset="1" stopColor="#E9BE5C" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="gem" cx="40%" cy="35%" r="70%">
            <Stop offset="0" stopColor="#F3D58A" />
            <Stop offset="1" stopColor={c.gold} />
          </RadialGradient>
          <RadialGradient id="hub" cx="50%" cy="40%" r="60%">
            <Stop offset="0" stopColor={isDark ? '#2E271D' : '#FFFFFF'} />
            <Stop offset="1" stopColor={isDark ? '#221D16' : '#F4EEE1'} />
          </RadialGradient>
          <RadialGradient id="hubShadow" cx="50%" cy="54%" r="50%">
            <Stop offset="0.7" stopColor="#6B5530" stopOpacity={isDark ? 0.5 : 0.22} />
            <Stop offset="1" stopColor="#6B5530" stopOpacity={0} />
          </RadialGradient>
        </Defs>

        {/* soft shadow around the dial, face and the engraved rings */}
        <Circle cx={r} cy={r} r={outer + 14} fill="url(#halo)" />
        <Circle cx={r} cy={r} r={outer} fill="url(#face)" stroke={ink} strokeWidth={2.5} />
        <Circle cx={r} cy={r} r={outer - 6} fill="none" stroke={ink} strokeWidth={1} strokeOpacity={0.8} />
        <Circle cx={r} cy={r} r={outer - 36} fill="none" stroke={ink} strokeWidth={1} strokeOpacity={0.55} />
        <Circle cx={r} cy={r} r={outer * 0.76} fill="none" stroke={ink} strokeWidth={0.8} strokeOpacity={0.4} />
        <Circle cx={r} cy={r} r={outer * 0.56} fill="none" stroke={ink} strokeWidth={0.8} strokeOpacity={0.4} />
        <Circle cx={r} cy={r} r={outer * 0.48} fill="none" stroke={ink} strokeWidth={0.8} strokeOpacity={0.3} />

        {/* the ring turns with north */}
        <G transform={`rotate(${northRel} ${r} ${r})`}>
          {ticks}
          {letters.map(([l, deg]) => {
            const p = at(deg, letterR);
            return (
              <SvgText
                key={l}
                x={p.x}
                y={p.y + 5}
                fill={c.textMuted}
                fontSize={15}
                fontFamily={fonts.scripture}
                textAnchor="middle"
                transform={`rotate(${deg} ${p.x} ${p.y})`}
              >
                {l}
              </SvgText>
            );
          })}
        </G>

        {/* needle: long gold point toward the Kotel, slim tail behind */}
        <Polygon points={`${tip.x},${tip.y} ${side1.x},${side1.y} ${tail.x},${tail.y} ${side2.x},${side2.y}`} fill={ink} opacity={0.9} />
        <Line x1={r} y1={r} x2={tail.x} y2={tail.y} stroke={c.card} strokeWidth={1} strokeOpacity={0.6} />

        {/* centre hub with a soft shadow */}
        <Circle cx={r} cy={r + 4} r={centerR + 12} fill="url(#hubShadow)" />
        <Circle cx={r} cy={r} r={centerR} fill="url(#hub)" stroke={c.line} strokeWidth={1} />

        {/* glowing point on the ring */}
        <Circle cx={dot.x} cy={dot.y} r={34} fill="url(#glow)" />
        <Circle cx={dot.x} cy={dot.y} r={19} fill="url(#gem)" stroke="#FFFFFF" strokeWidth={2.5} />
        <Circle cx={dot.x} cy={dot.y} r={10} fill="none" stroke="#FFFFFF" strokeWidth={2} strokeOpacity={0.9} />
        <Circle cx={dot.x} cy={dot.y} r={4.5} fill="#FFFFFF" />

        {/* small Western Wall mark: ashlar stones */}
        <G transform={`translate(${wall.x - 13} ${wall.y - 10})`}>
          <Rect x={0} y={0} width={26} height={20} rx={2} fill={isDark ? '#3A3020' : '#F3E9D2'} stroke={c.gold} strokeWidth={1.2} />
          <Path
            d="M0 5H26M0 10H26M0 15H26M8 0V5M18 0V5M4 5V10M13 5V10M22 5V10M8 10V15M18 10V15M4 15V20M13 15V20M22 15V20"
            stroke={c.gold}
            strokeWidth={0.9}
            strokeOpacity={0.85}
          />
        </G>
      </Svg>
      {/* Big arrow in the centre pointing straight at the Kotel; a check mark when facing it. */}
      <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
        <View style={[styles.center, { width: centerR * 2, height: centerR * 2, borderRadius: centerR, backgroundColor: aligned ? c.gold : 'transparent', transform: [{ rotate: aligned ? '0deg' : `${rel}deg` }] }]}>
          <Icon name={aligned ? 'check-bold' : 'arrow-up-bold'} size={centerR * 1.15} color={aligned ? '#FFFFFF' : c.gold} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ center: { alignItems: 'center', justifyContent: 'center' } });
