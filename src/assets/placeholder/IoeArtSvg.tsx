const NAVY = '#1F2A44';

export interface IoeArtSvgProps {
  className?: string;
}

/**
 * Trophy badge SVG for IOE Hub (locked or unlocked).
 */
export function IoeTrophySvg({
  locked = false,
  className,
}: IoeArtSvgProps & { locked?: boolean }) {
  const cupFill = locked ? '#D9E4F2' : '#FFD166';
  const cupAccent = locked ? '#B8C9DF' : '#FFB020';

  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <circle
        cx="60"
        cy="60"
        r="54"
        fill={locked ? '#EEF5FF' : '#FFF4CC'}
        stroke={NAVY}
        strokeWidth="3.5"
      />
      {/* Trophy handles */}
      <path
        d="M34 36 H22 C18 36 16 42 18 49 C20 56 28 60 36 60"
        fill="none"
        stroke={NAVY}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M86 36 H98 C102 36 104 42 102 49 C100 56 92 60 84 60"
        fill="none"
        stroke={NAVY}
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Cup body */}
      <path
        d="M34 28 H86 V50 C86 67 74 78 60 78 C46 78 34 67 34 50 Z"
        fill={cupFill}
        stroke={NAVY}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M42 34 H78 V48 C78 60 70 68 60 68 C50 68 42 60 42 48 Z"
        fill={cupAccent}
        opacity="0.55"
      />
      {/* Stem and base */}
      <rect x="54" y="78" width="12" height="14" fill={cupAccent} stroke={NAVY} strokeWidth="3.5" />
      <rect
        x="40"
        y="90"
        width="40"
        height="12"
        rx="5"
        fill="#77C7F2"
        stroke={NAVY}
        strokeWidth="3.5"
      />
      {locked ? (
        <g>
          <rect
            x="48"
            y="46"
            width="24"
            height="20"
            rx="5"
            fill="#FFFFFF"
            stroke={NAVY}
            strokeWidth="3"
          />
          <path
            d="M53 46 V40 C53 35 67 35 67 40 V46"
            fill="none"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="60" cy="56" r="3" fill="#2F80ED" />
        </g>
      ) : (
        <path
          d="M60 36 L64 44 L73 45 L66 51 L68 60 L60 55 L52 60 L54 51 L47 45 L56 44 Z"
          fill="#FFFFFF"
          stroke={NAVY}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

/**
 * Clock badge SVG for timed mock exam (S25).
 */
export function IoeClockSvg({
  urgent = false,
  className,
}: IoeArtSvgProps & { urgent?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle cx="22" cy="14" r="6" fill={urgent ? '#FF8F74' : '#FFD166'} stroke={NAVY} strokeWidth="3" />
      <circle cx="42" cy="14" r="6" fill={urgent ? '#FF8F74' : '#FFD166'} stroke={NAVY} strokeWidth="3" />
      <circle
        cx="32"
        cy="34"
        r="21"
        fill="#FFFFFF"
        stroke={urgent ? '#EB5757' : NAVY}
        strokeWidth="3.5"
      />
      <circle cx="32" cy="34" r="16" fill={urgent ? '#FFF0EE' : '#EEF6FF'} />
      <path
        d="M32 23 V35 L40 39"
        fill="none"
        stroke={urgent ? '#EB5757' : NAVY}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="34" r="2.8" fill={NAVY} />
    </svg>
  );
}

/**
 * Reading book & island scene SVG for IOE Q10 short passage questions.
 */
export function IoeReadingSvg({ className }: IoeArtSvgProps) {
  return (
    <svg className={className} viewBox="0 0 120 90" aria-hidden="true" focusable="false">
      <rect x="6" y="8" width="108" height="74" rx="16" fill="#EBF6FF" stroke={NAVY} strokeWidth="3" />
      <path
        d="M18 22 C34 16 48 18 60 25 V66 C48 60 34 58 18 64 Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M102 22 C86 16 72 18 60 25 V66 C72 60 86 58 102 64 Z"
        fill="#FFFDF5"
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M27 33 H50 M27 42 H48 M27 51 H45" stroke="#2F80ED" strokeWidth="3" strokeLinecap="round" />
      <path d="M70 33 H93 M70 42 H91 M70 51 H86" stroke="#27AE60" strokeWidth="3" strokeLinecap="round" />
      <circle cx="92" cy="18" r="7" fill="#FFD166" stroke={NAVY} strokeWidth="2.4" />
    </svg>
  );
}

/**
 * Mistake notebook SVG for S27.
 */
export function IoeNotebookSvg({
  clean = false,
  className,
}: IoeArtSvgProps & { clean?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <rect
        x="24"
        y="16"
        width="76"
        height="88"
        rx="14"
        fill={clean ? '#D8F5E4' : '#FFE8C2'}
        stroke={NAVY}
        strokeWidth="3.5"
      />
      <rect
        x="32"
        y="24"
        width="60"
        height="72"
        rx="8"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth="2.5"
      />
      {/* Spiral rings */}
      {[30, 46, 62, 78, 92].map((y) => (
        <rect
          key={y}
          x="16"
          y={y - 4}
          width="16"
          height="8"
          rx="4"
          fill="#77C7F2"
          stroke={NAVY}
          strokeWidth="2.5"
        />
      ))}
      {clean ? (
        <path
          d="M46 60 L56 70 L78 46"
          fill="none"
          stroke="#27AE60"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <g>
          <path d="M44 42 H80 M44 56 H74 M44 70 H66" stroke="#2F80ED" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="80" cy="78" r="14" fill="#FFB020" stroke={NAVY} strokeWidth="3" />
          <path d="M80 71 V79 M80 84 V85" stroke={NAVY} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

/**
 * Mouse & Keyboard mode icons for S28.
 */
export function IoeSkillIconSvg({
  mode,
  className,
}: IoeArtSvgProps & { mode: 'drag' | 'type' | 'speaker' | 'practice' | 'exam' | 'mistakes' | 'keyboard' }) {
  if (mode === 'drag' || mode === 'keyboard') {
    return (
      <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <rect x="8" y="18" width="48" height="30" rx="8" fill="#77C7F2" stroke={NAVY} strokeWidth="3" />
        {[14, 24, 34, 44].map((x) => (
          <rect key={x} x={x} y="24" width="7" height="7" rx="2" fill="#FFFFFF" stroke={NAVY} strokeWidth="2" />
        ))}
        <rect x="18" y="35" width="28" height="7" rx="3" fill="#FFD166" stroke={NAVY} strokeWidth="2" />
        <path
          d="M44 40 L56 48 L50 50 L48 56 Z"
          fill="#FF8F74"
          stroke={NAVY}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (mode === 'type') {
    return (
      <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <rect x="8" y="14" width="48" height="36" rx="9" fill="#FFF4CC" stroke={NAVY} strokeWidth="3" />
        <rect x="14" y="21" width="11" height="11" rx="3" fill="#FFFFFF" stroke={NAVY} strokeWidth="2.2" />
        <rect x="27" y="21" width="11" height="11" rx="3" fill="#FF8F74" stroke={NAVY} strokeWidth="2.2" />
        <rect x="40" y="21" width="11" height="11" rx="3" fill="#FFFFFF" stroke={NAVY} strokeWidth="2.2" />
        <rect x="18" y="36" width="28" height="8" rx="3" fill="#2F80ED" stroke={NAVY} strokeWidth="2.2" />
      </svg>
    );
  }

  if (mode === 'speaker') {
    return (
      <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <path
          d="M14 25 H24 L37 14 V50 L24 39 H14 Z"
          fill="#2F80ED"
          stroke={NAVY}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M43 24 C47 28 47 36 43 40" fill="none" stroke="#FFB020" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M49 18 C55 25 55 39 49 46" fill="none" stroke="#27AE60" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (mode === 'practice') {
    return (
      <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <circle cx="32" cy="32" r="24" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
        <circle cx="32" cy="32" r="15" fill="#FFFFFF" stroke={NAVY} strokeWidth="2.5" />
        <circle cx="32" cy="32" r="6" fill="#EB5757" stroke={NAVY} strokeWidth="2.2" />
      </svg>
    );
  }

  if (mode === 'exam') {
    return <IoeClockSvg className={className} />;
  }

  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect x="14" y="10" width="36" height="44" rx="8" fill="#FFE8C2" stroke={NAVY} strokeWidth="3" />
      <path d="M22 24 H42 M22 33 H38 M22 42 H32" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
      <circle cx="44" cy="44" r="9" fill="#FF8F74" stroke={NAVY} strokeWidth="2.5" />
      <path d="M44 40 V45 M44 48 V49" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Illustrated drag-and-drop items for S28 Mouse & Drag training.
 */
export function IoeDragItemSvg({
  item,
  className,
}: IoeArtSvgProps & { item: 'apple' | 'star' | 'shell' | 'book' }) {
  if (item === 'apple') {
    return (
      <svg className={className} viewBox="0 0 80 80" aria-hidden="true" focusable="false">
        <path d="M40 20 C41 12 47 9 52 10" fill="none" stroke={NAVY} strokeWidth="3.5" strokeLinecap="round" />
        <path d="M41 19 C49 12 58 15 56 23 C49 25 43 23 41 19 Z" fill="#27AE60" stroke={NAVY} strokeWidth="2.5" />
        <path
          d="M40 24 C27 21 16 32 18 47 C20 62 32 70 40 66 C48 70 60 62 62 47 C64 32 53 21 40 24 Z"
          fill="#FF6B6B"
          stroke={NAVY}
          strokeWidth="3.5"
        />
        <ellipse cx="29" cy="36" rx="4" ry="7" fill="#FFA8A8" transform="rotate(-20 29 36)" />
      </svg>
    );
  }

  if (item === 'star') {
    return (
      <svg className={className} viewBox="0 0 80 80" aria-hidden="true" focusable="false">
        <path
          d="M40 10 L48 29 L69 31 L53 45 L58 66 L40 55 L22 66 L27 45 L11 31 L32 29 Z"
          fill="#FFD166"
          stroke={NAVY}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <circle cx="34" cy="38" r="2.5" fill={NAVY} />
        <circle cx="46" cy="38" r="2.5" fill={NAVY} />
        <path d="M36 45 Q40 49 44 45" fill="none" stroke={NAVY} strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (item === 'shell') {
    return (
      <svg className={className} viewBox="0 0 80 80" aria-hidden="true" focusable="false">
        <path
          d="M14 48 C14 26 26 16 40 16 C54 16 66 26 66 48 L50 62 H30 Z"
          fill="#FFA8D5"
          stroke={NAVY}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path d="M40 18 V60 M28 24 L35 60 M52 24 L45 60" stroke={NAVY} strokeWidth="2.5" strokeLinecap="round" />
        <rect x="26" y="56" width="28" height="10" rx="5" fill="#FFE066" stroke={NAVY} strokeWidth="3" />
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      <rect x="16" y="16" width="48" height="48" rx="8" fill="#5AA9E6" stroke={NAVY} strokeWidth="3.5" />
      <rect x="22" y="16" width="8" height="48" fill="#2F80ED" stroke={NAVY} strokeWidth="2.5" />
      <rect x="35" y="26" width="21" height="14" rx="3" fill="#FFFFFF" stroke={NAVY} strokeWidth="2.5" />
      <path d="M35 48 H55 M35 55 H50" stroke="#FFF9EC" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
