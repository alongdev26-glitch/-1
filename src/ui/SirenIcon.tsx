/** A flashing police light on its base, for the "מעצר" corner. */
export function SirenIcon() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      {/* light rays */}
      <g stroke="#2f7fd8" strokeWidth="2.4" strokeLinecap="round">
        <path d="M4 14l5 2.5M3 22h5.5M6 7.5l4.5 4" />
      </g>
      <g stroke="#ef5b4c" strokeWidth="2.4" strokeLinecap="round">
        <path d="M36 14l-5 2.5M37 22h-5.5M34 7.5l-4.5 4" />
      </g>
      {/* dome */}
      <path d="M11 30V19c0-5 4-9 9-9s9 4 9 9v11z" fill="#2f7fd8" stroke="#14233a" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M20 10c5 0 9 4 9 9v11h-9z" fill="#ef5b4c" stroke="#14233a" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M14.5 18c0-2.4 1.6-4.4 3.8-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.85" />
      {/* base */}
      <rect x="7" y="29.5" width="26" height="6" rx="1.6" fill="#26323f" stroke="#14233a" strokeWidth="1.4" />
      <rect x="10" y="31.6" width="20" height="1.6" rx="0.8" fill="#8a97a8" />
    </svg>
  );
}
