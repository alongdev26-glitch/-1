import { SirenIcon } from './SirenIcon';
import { House, Hotel } from './Building';
import { useRef, type ReactNode } from 'react';
import { BOARD, GROUP_COLORS, gridPos, sideOf, type Space } from '../data/board';
import type { GameState } from '../engine/types';
import { Token } from './Token';
import { useCosmetics } from './Cosmetics';
import './Board.css';
import { dir, t } from '../i18n';
import { edition, editionLang, money } from '../data/editions';
import { TrainIcon } from './TrainIcon';

const ICONS: Record<NonNullable<Space['icon']>, string> = {
  train: '🚂',
  bulb: '💡',
  tap: '🚰',
  bill: '🧾',
  envelope: '✉️',
};

/** A sealed letter with a gold wax seal, for the "מעטפה" squares. */
function EnvelopeIcon() {
  return (
    <svg viewBox="0 0 32 24" aria-hidden="true">
      <rect x="1.5" y="2" width="29" height="20" rx="2" fill="#fffaf0" stroke="#5a4630" strokeWidth="1.2" />
      <path d="M2 21.4l10.6-8.6M30 21.4l-10.6-8.6" stroke="#5a4630" strokeWidth="1" fill="none" />
      <path d="M2 2.6L16 14 30 2.6" fill="#f3e3c4" stroke="#5a4630" strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx="16" cy="13.4" r="3.6" fill="#d48a00" stroke="#7a4a00" strokeWidth="0.8" />
      <path d="M14.4 13.4h3.2M16 11.8v3.2" stroke="#fff3c4" strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
}

/** Three numbered lotto balls, for the lotto-pot corner. */
function LottoBalls() {
  const balls = [
    { x: 28, y: 42, c: '#2f7fd8', n: '7' },
    { x: 60, y: 30, c: '#d48a00', n: '21' },
    { x: 92, y: 42, c: '#c2306f', n: '3' },
  ];
  return (
    <svg viewBox="0 0 120 70" aria-hidden="true">
      {balls.map((b) => (
        <g key={b.n}>
          <circle cx={b.x} cy={b.y} r="20" fill={b.c} stroke="#2a1d0a" strokeWidth="2.5" />
          <circle cx={b.x} cy={b.y} r="10.5" fill="#fff" />
          <text x={b.x} y={b.y + 4.6} textAnchor="middle" fontSize="13" fontWeight="900" fill="#2a1d0a" fontFamily="Rubik, Arial, sans-serif">
            {b.n}
          </text>
          <path d={`M${b.x - 12} ${b.y - 9}a14 14 0 0 1 9-6`} stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.6" />
        </g>
      ))}
      <path d="M8 66h104" stroke="#2a1d0a" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function SpaceFace({ sp }: { sp: Space }) {
  if (sp.kind === 'property') {
    return (
      <>
        <div className={`strip g-${sp.group}`} style={{ background: GROUP_COLORS[sp.group!] }}>
          {sp.city}
        </div>
        <div className="sp-name">{sp.name}</div>
        <div className="sp-price">{money(sp.price!)}</div>
      </>
    );
  }
  if (sp.kind === 'chance') {
    return (
      <>
        <div className="sp-name">{sp.name}</div>
        <div className="sp-q">🎁</div>
      </>
    );
  }
  return (
    <>
      <div className="sp-name">{sp.name}</div>
      {sp.icon === 'envelope' ? (
        <div className="sp-icon sp-chest">
          <EnvelopeIcon />
        </div>
      ) : sp.icon === 'train' ? (
        <div className="sp-icon sp-chest sp-train">
          <TrainIcon />
        </div>
      ) : (
        sp.icon && <div className="sp-icon">{ICONS[sp.icon]}</div>
      )}
      {sp.price && <div className="sp-price">{money(sp.price)}</div>}
      {sp.kind === 'tax' && <div className="sp-price">{money(sp.amount!)}</div>}
    </>
  );
}

function Corner({ sp }: { sp: Space }) {
  switch (sp.kind) {
    case 'go':
      return (
        <div className="corner-inner go">
          <small>{edition().corners.goNote}</small>
          <b>{edition().corners.go}</b>
          <span className="go-arrow" />
        </div>
      );
    case 'jail':
      return (
        <div className="corner-inner">
          <div className="jail-cell">
            <b>{edition().corners.jail}</b>
          </div>
          <b>{edition().corners.visiting}</b>
        </div>
      );
    case 'parking':
      return (
        <div className="corner-inner parking">
          <b>{edition().corners.parking1}</b>
          <b>{edition().corners.parking2}</b>
          <span className="parking-balls">
            <LottoBalls />
          </span>
        </div>
      );
    default:
      return (
        <div className="corner-inner">
          <b>{edition().corners.toJail1}</b>
          <span className="corner-icon corner-siren">
            <SirenIcon />
          </span>
          {edition().corners.toJail2 && <b>{edition().corners.toJail2}</b>}
        </div>
      );
  }
}

interface Props {
  game: GameState;
  /** animated token positions, per player */
  shown: number[];
  onSpace: (id: number) => void;
  center?: ReactNode;
  /** a space to light up while its money animation plays */
  highlight?: { space: number; tone: 'gain' | 'loss'; badge?: string } | null;
}

// The board's grid: corners are 1.55 wide, the other squares 1, 12.1 in all.
const C = 1.55;
const TOTAL = 2 * C + 9;
/** the center of grid track 1..11, as a share of the board */
const trackCenter = (n: number) => (n === 1 ? C / 2 : n === 11 ? TOTAL - C / 2 : C + n - 1.5) / TOTAL;

/** The tokens ride on their own layer, so each step slides smoothly into the next square. */
function TokenLayer({ game, shown, skinFor }: { game: GameState; shown: number[]; skinFor: (id: number) => string }) {
  const last = useRef<number[]>(shown);
  const prev = last.current;
  last.current = shown;
  const live = game.players.filter((p) => !p.bankrupt);
  return (
    <div className="token-layer" aria-hidden="true">
      {live.map((p) => {
        const at = shown[p.id];
        const [row, col] = gridPos(at);
        // players on the same square stand side by side
        const mates = live.filter((q) => shown[q.id] === at);
        const k = mates.indexOf(p);
        const x = trackCenter(col) * 100 + (k - (mates.length - 1) / 2) * 1.6;
        const y = trackCenter(row) * 100;
        const from = prev[p.id] ?? at;
        const far = at !== from && (at - from + 40) % 40 > 1;
        return (
          <div
            key={p.id}
            className={`token-ride${far ? ' far' : ''}`}
            style={{ transform: `translate(${x}%, ${y}%)`, zIndex: p.id === game.current ? 2 : 1 }}
          >
            {/* keyed by the square, so every step plays the hop */}
            <span className="token-at" key={at}>
              <Token token={p.token} color={p.color} active={p.id === game.current} skin={skinFor(p.id)} />
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function Board({ game, shown, onSpace, center, highlight }: Props) {
  const { skinFor, board } = useCosmetics();
  // the squares speak the game's edition, whatever the menus' language
  const edLang = editionLang();
  const edDir = dir(edLang);
  return (
    <div className={`board ${board}`} dir="ltr">
      {BOARD.map((sp) => {
        const [row, col] = gridPos(sp.id);
        const side = sideOf(sp.id);
        const st = game.props[sp.id];
        const owner = st.owner !== null ? game.players[st.owner] : null;
        return (
          <button
            key={sp.id}
            className={`space side-${side}${sp.id % 10 === 0 ? ` corner corner-${sp.id}` : ''}${owner ? ' owned' : ''}${
              shown[game.current] === sp.id ? ' here' : ''
            }${
              highlight?.space === sp.id ? ` glow glow-${highlight.tone}` : ''
            }`}
            style={{ gridRow: row, gridColumn: col, ...(owner ? { ['--owner' as string]: owner.color } : {}) }}
            onClick={() => onSpace(sp.id)}
            aria-label={owner ? `${sp.name}, ${t('ownedBy', { name: owner.name })}` : sp.name}
          >
            <div className={`face${st.mortgaged ? ' mortgaged' : ''}${st.houses > 0 ? ' has-bld' : ''}`} dir={edDir}>
              {side === 'corner' ? <Corner sp={sp} /> : <SpaceFace sp={sp} />}
              {st.houses > 0 && (
                <div className="buildings">
                  {st.houses === 5 ? (
                    <Hotel key="hotel" className="pop" />
                  ) : (
                    Array.from({ length: st.houses }, (_, i) => <House key={i} className="pop" />)
                  )}
                </div>
              )}
              {owner && (
                <span className="owner-badge" title={t('ownedBy', { name: owner.name })}>
                  <Token token={owner.token} color="#fff" size="1em" />
                </span>
              )}
              {st.mortgaged && <span className="mort-tag">{t('mortgaged', {}, edLang)}</span>}
            </div>
            {highlight?.space === sp.id && highlight.badge && (
              <span key={highlight.badge} dir="ltr" className={`space-badge ${highlight.tone}`}>
                {highlight.badge}
              </span>
            )}
          </button>
        );
      })}
      <TokenLayer game={game} shown={shown} skinFor={skinFor} />
      <div className="board-center">
        <div className="plaque" dir={edDir}>
          <span className={edLang === 'ja' ? 'long' : undefined}>{t('appName', {}, edLang)}</span>
          <div className="plaque-pot">
            <b className="pot-label">{t('lottoPotIcon', {}, edLang)}</b>
            <b key={game.pot} className="pot-amount" dir="ltr">
              {money(game.pot)}
            </b>
          </div>
        </div>
        {center}
      </div>
    </div>
  );
}
