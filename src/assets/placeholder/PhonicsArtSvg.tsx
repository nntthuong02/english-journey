const NAVY = '#1F2A44';

export type PhonicsPackVisual = 'alphabet' | 'cvc' | 'digraphs' | 'rhyme';

export interface PhonicsPackIconSvgProps {
  pack: PhonicsPackVisual;
  className?: string;
}

export function PhonicsPackIconSvg({ pack, className }: PhonicsPackIconSvgProps) {
  if (pack === 'alphabet') {
    return (
      <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <rect
          x="8"
          y="18"
          width="24"
          height="24"
          rx="6"
          fill="#FF8F74"
          stroke={NAVY}
          strokeWidth="3"
        />
        <rect
          x="32"
          y="10"
          width="24"
          height="24"
          rx="6"
          fill="#FFD166"
          stroke={NAVY}
          strokeWidth="3"
        />
        <rect
          x="22"
          y="30"
          width="24"
          height="24"
          rx="6"
          fill="#77C7F2"
          stroke={NAVY}
          strokeWidth="3"
        />
        <text
          x="20"
          y="35"
          textAnchor="middle"
          fill={NAVY}
          fontFamily="'Andika', sans-serif"
          fontSize="14"
          fontWeight="700"
        >
          A
        </text>
        <text
          x="44"
          y="27"
          textAnchor="middle"
          fill={NAVY}
          fontFamily="'Andika', sans-serif"
          fontSize="14"
          fontWeight="700"
        >
          B
        </text>
        <text
          x="34"
          y="47"
          textAnchor="middle"
          fill={NAVY}
          fontFamily="'Andika', sans-serif"
          fontSize="14"
          fontWeight="700"
        >
          C
        </text>
      </svg>
    );
  }

  if (pack === 'cvc') {
    return (
      <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <line x1="16" y1="34" x2="48" y2="34" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
        <rect
          x="6"
          y="20"
          width="16"
          height="24"
          rx="5"
          fill="#4DA3FF"
          stroke={NAVY}
          strokeWidth="3"
        />
        <rect
          x="24"
          y="16"
          width="16"
          height="28"
          rx="5"
          fill="#FF6B7D"
          stroke={NAVY}
          strokeWidth="3"
        />
        <rect
          x="42"
          y="20"
          width="16"
          height="24"
          rx="5"
          fill="#4DA3FF"
          stroke={NAVY}
          strokeWidth="3"
        />
        <circle cx="14" cy="48" r="4" fill="#FFD166" stroke={NAVY} strokeWidth="2.4" />
        <circle cx="32" cy="48" r="4" fill="#FFD166" stroke={NAVY} strokeWidth="2.4" />
        <circle cx="50" cy="48" r="4" fill="#FFD166" stroke={NAVY} strokeWidth="2.4" />
      </svg>
    );
  }

  if (pack === 'digraphs') {
    return (
      <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <circle cx="24" cy="34" r="15" fill="#C4A5ED" stroke={NAVY} strokeWidth="3" />
        <circle cx="40" cy="30" r="15" fill="#9B51E0" stroke={NAVY} strokeWidth="3" />
        <path
          d="M24 26 L28 34 L20 34 Z"
          fill="#FFF9EC"
          stroke={NAVY}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M42 18 L44 24 L50 26 L44 28 L42 34 L40 28 L34 26 L40 24 Z"
          fill="#FFD166"
          stroke={NAVY}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle cx="22" cy="42" r="9" fill="#FFB020" stroke={NAVY} strokeWidth="3" />
      <circle cx="44" cy="36" r="9" fill="#27AE60" stroke={NAVY} strokeWidth="3" />
      <path
        d="M31 42 V18 L53 13 V36"
        fill="none"
        stroke={NAVY}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M31 24 L53 19"
        fill="none"
        stroke="#FF7B7B"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SyllableClapSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path
        d="M14 42 L24 22 Q27 17 31 20 L26 36 L34 21 Q38 17 41 21 L32 45 Q23 51 14 42 Z"
        fill="#FFD166"
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M36 46 L42 26 Q45 21 49 24 L44 39 L51 28 Q55 26 56 31 L48 50 Q41 53 36 46 Z"
        fill="#FFB020"
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M18 14 L23 19 M32 9 L32 16 M46 13 L42 18" stroke="#E8505B" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
