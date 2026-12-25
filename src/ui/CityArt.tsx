import { BOARD, GROUP_COLORS } from '../data/board';
import { TrainIcon } from './TrainIcon';
import { Icon } from './TabIcons';
import './CityArt.css';

/** Building shapes: x, width, height, roof (0 flat, 1 gable, 2 dome, 3 spire) */
type Bld = [number, number, number, 0 | 1 | 2 | 3];
const STREETS: Bld[][] = [
  [[4, 18, 22, 1], [24, 14, 34, 0], [40, 22, 18, 1], [64, 13, 40, 3], [79, 19, 26, 2], [100, 17, 20, 1]],
  [[3, 14, 32, 2], [19, 22, 20, 1], [43, 13, 42, 3], [58, 20, 24, 0], [80, 15, 36, 0], [97, 20, 19, 1]],
  [[5, 21, 19, 1], [28, 15, 38, 3], [45, 18, 27, 2], [65, 21, 20, 1], [88, 12, 41, 0], [102, 15, 24, 1]],
];

const roof = (x: number, w: number, top: number, kind: number) => {
  const m = x + w / 2;
  if (kind === 1) return <path d={`M${x - 1.5} ${top}L${m} ${top - 8}L${x + w + 1.5} ${top}Z`} />;
  if (kind === 2) return <path d={`M${x} ${top}a${w / 2} ${w / 2.4} 0 0 1 ${w} 0Z`} />;
  if (kind === 3) return <path d={`M${x} ${top}L${m} ${top - 11}L${x + w} ${top}Z`} />;
  return <rect x={x - 1} y={top - 2} width={w + 2} height="2.6" rx="0.8" />;
};

/** The picture on a property card: its street at dusk in the group's color (or the station / company). */
export function CityArt({ id }: { id: number }) {
  const sp = BOARD[id];
  if (sp.kind !== 'property') {
    return (
      <span className="art art-plain">
        {sp.kind === 'railroad' ? <TrainIcon /> : <Icon name={sp.icon === 'bulb' ? 'bulb' : 'tap'} />}
      </span>
    );
  }
  const row = STREETS[id % STREETS.length];
  return (
    <span className="art" style={{ ['--art' as string]: GROUP_COLORS[sp.group!] }}>
      <svg viewBox="0 0 120 60" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <circle cx={id % 2 ? 38 : 57} cy="11" r="6" className="art-moon" />
        <path d="M0 60V34h9v-8h10v12h8V22h11v16h13V28h9v10h14V20h9v18h13V30h10v8h14v22Z" className="art-far" />
        {row.map(([x, w, h, r], i) => {
          const top = 60 - h;
          const cols = Math.max(2, Math.floor(w / 6));
          const rows = Math.floor((h - 5) / 7);
          const gap = w / (cols + 0.4);
          return (
            <g key={x} className={i % 2 ? 'art-b' : 'art-a'}>
              <g className="art-roof">{roof(x, w, top, r)}</g>
              <rect x={x} y={top} width={w} height={h} />
              {Array.from({ length: rows * cols }, (_, k) => (
                <rect
                  key={k}
                  className={(k * 7 + id + i) % 5 ? 'art-lit' : 'art-dark'}
                  x={x + gap * 0.42 + (k % cols) * gap}
                  y={top + 4 + Math.floor(k / cols) * 7}
                  width="2.6"
                  height="3.8"
                  rx="0.6"
                />
              ))}
            </g>
          );
        })}
      </svg>
    </span>
  );
}
