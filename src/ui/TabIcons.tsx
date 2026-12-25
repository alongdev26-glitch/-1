/** The game's own drawn icons for the tab bar and the lists, in place of emojis. */
import type { ReactElement } from 'react';

export type IconName = 'board' | 'mine' | 'market' | 'trade' | 'profile' | 'bot' | 'jail' | 'pot' | 'house' | 'bulb' | 'tap';

const LINE = '#2a1a4a';

const ART: Record<IconName, ReactElement> = {
  // one big die, tilted
  board: (
    <g transform="rotate(-10 16 16)">
      <rect x="5" y="5" width="22" height="22" rx="6" fill="#fffaf0" stroke={LINE} strokeWidth="1.6" />
      <path d="M6 21v1a4.5 4.5 0 0 0 4.5 4.500h11A4.5 4.5 0 0 0 26 22v-1a4 4 0 0 1-4 3H10a4 4 0 0 1-4-3Z" fill="#d9c9a8" />
      {[[11, 11], [21, 11], [16, 16], [11, 21], [21, 21]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="2.3" fill="#e3001b" />
      ))}
    </g>
  ),
  // two title deeds
  mine: (
    <g stroke={LINE} strokeWidth="1.5" strokeLinejoin="round">
      <g transform="rotate(-13 12 18)">
        <rect x="4" y="7" width="15" height="20" rx="2.5" fill="#e9dcbc" />
        <path d="M4 9.500A2.5 2.5 0 0 1 6.5 7h10A2.5 2.5 0 0 1 19 9.500V13H4Z" fill="#1e9bd7" />
      </g>
      <g transform="rotate(7 20 17)">
        <rect x="12" y="5" width="15" height="21" rx="2.5" fill="#fffaf0" />
        <path d="M12 7.500A2.5 2.5 0 0 1 14.5 5h10A2.5 2.5 0 0 1 27 7.500V12H12Z" fill="#e3001b" />
        <path d="M15 16.500h9M15 20h6" strokeLinecap="round" fill="none" />
      </g>
    </g>
  ),
  // a house with a price tag
  market: (
    <g stroke={LINE} strokeWidth="1.5" strokeLinejoin="round">
      <path d="M5 15h16v12H5Z" fill="#fffaf0" />
      <path d="M2.5 16 13 6l10.5 10Z" fill="#e3001b" />
      <rect x="10.5" y="19.5" width="5" height="7.5" rx="0.8" fill="#8b4a1e" />
      <path d="M19 18.5 23.5 14H29a1 1 0 0 1 1 1v5.500L25 26a1.5 1.5 0 0 1-2.2 0L19 21.500a2 2 0 0 1 0-3Z" fill="#ffcf4a" />
      <circle cx="26.7" cy="17.3" r="1.2" fill={LINE} stroke="none" />
    </g>
  ),
  // two arrows changing places
  trade: (
    <g stroke={LINE} strokeWidth="1.5" strokeLinejoin="round">
      <path d="M4 9.500h14V5l10 7.500L18 20v-4.500H4Z" fill="#35c26a" transform="translate(0 -2)" />
      <path d="M28 21.500H14V17L4 24.5 14 32v-4.500h14Z" fill="#ffcf4a" transform="translate(0 -3)" />
    </g>
  ),
  profile: (
    <g stroke={LINE} strokeWidth="1.5" strokeLinejoin="round">
      <path d="M4.5 28c0-6.5 5-10.5 11.5-10.500S27.5 21.5 27.5 28Z" fill="#4d8dff" />
      <circle cx="16" cy="11" r="6.8" fill="#ffd9b0" />
      <path d="M9.2 10.500C9 5.5 12 3 16 3s7 2.5 6.8 7.500c-2-.5-3.3-1.7-4-3.2-2.3 2.2-5.6 3.3-9.6 3.200Z" fill="#6b3a1c" />
    </g>
  ),
  bot: (
    <g stroke={LINE} strokeWidth="1.5" strokeLinejoin="round">
      <path d="M16 9V4.5" strokeLinecap="round" />
      <circle cx="16" cy="4" r="2" fill="#ff5a5a" />
      <rect x="6" y="9" width="20" height="16" rx="5" fill="#b9c8e6" />
      <rect x="9" y="13" width="14" height="6" rx="3" fill="#1d2550" />
      <circle cx="13" cy="16" r="1.5" fill="#5fe6ff" stroke="none" />
      <circle cx="19" cy="16" r="1.5" fill="#5fe6ff" stroke="none" />
      <path d="M13 22h6" strokeLinecap="round" />
    </g>
  ),
  jail: (
    <g stroke={LINE} strokeWidth="1.5" strokeLinejoin="round">
      <rect x="5" y="5" width="22" height="22" rx="3" fill="#f28c1e" />
      <path d="M10.5 5v22M16 5v22M21.5 5v22" strokeWidth="2.4" />
    </g>
  ),
  // a pot of coins
  pot: (
    <g stroke="#6b3a00" strokeWidth="1.4" strokeLinejoin="round">
      <circle cx="11" cy="10" r="4.5" fill="#ffd23f" />
      <circle cx="21" cy="10" r="4.5" fill="#ffd23f" />
      <circle cx="16" cy="7.5" r="4.5" fill="#ffe27a" />
      <path d="M5 13h22c1.5 3 2.5 5.5 2.5 8 0 5-4 7.5-13.5 7.500S2.5 26 2.5 21c0-2.5 1-5 2.5-8Z" fill="#c23a2b" />
      <rect x="3.5" y="11.5" width="25" height="4" rx="2" fill="#e8604c" />
      <circle cx="16" cy="21.5" r="4" fill="#ffd23f" />
    </g>
  ),
  house: (
    <g stroke="#0b4d20" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M6 15h20v13H6Z" fill="#2fbf5b" />
      <path d="M2.5 16.5 16 4l13.5 12.500Z" fill="#137a33" />
      <rect x="13" y="20" width="6" height="8" rx="1" fill="#0b4d20" />
    </g>
  ),
  bulb: (
    <g stroke="#6b4a00" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M16 3a9 9 0 0 0-5 16.500c1 .8 1.5 1.7 1.5 3h7c0-1.3.5-2.2 1.5-3A9 9 0 0 0 16 3Z" fill="#ffd84d" />
      <path d="M12.5 22.500h7v3.500a2.5 2.5 0 0 1-2.5 2.500h-2a2.5 2.5 0 0 1-2.5-2.500Z" fill="#aeb8c8" />
      <path d="M13 13l3 3 3-3M16 16v6" fill="none" strokeLinecap="round" />
    </g>
  ),
  tap: (
    <g stroke="#2b3a4c" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M3 11h9V8.500h7V11c5 0 8 3 8 8v1h-6v-1c0-1.5-.8-2-2-2H3Z" fill="#b7c6d6" />
      <path d="M10.5 4.500h10v3h-10Z" fill="#e3001b" />
      <path d="M24 22.500c2 2.4 2.8 3.6 2.8 4.700a2.8 2.8 0 0 1-5.6 0c0-1.1.8-2.3 2.8-4.700Z" fill="#39b0f0" />
    </g>
  ),
};

export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  return (
    <svg className={`ico ico-${name} ${className}`} viewBox="0 0 32 32" aria-hidden="true">
      {ART[name]}
    </svg>
  );
}

/** A "one · two" line as separate lines, so an amount never breaks away from its currency. */
export const Lines = ({ text }: { text: string }) => (
  <>
    {text
      .split(' · ')
      .filter(Boolean)
      .map((s) => (
        <span className="line" key={s}>
          {s}
        </span>
      ))}
  </>
);

/** A translated line without its leading emoji, for places that show a drawn icon instead. */
export const plain = (s: string) => s.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, '');
