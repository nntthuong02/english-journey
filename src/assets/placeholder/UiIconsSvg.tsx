export interface IconSvgProps {
  className?: string;
}

const NAVY = '#1F2A44';

export function WaterCupSvg({ className }: IconSvgProps) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path
        d="M18 18 H46 L42 52 Q41 56 32 56 Q23 56 22 52 Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M21 30 Q27 26 32 30 Q37 34 43 30 L41 50 Q40 53 32 53 Q24 53 23 50 Z"
        fill="#4DA3FF"
        stroke={NAVY}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M34 26 L40 10 L48 10"
        fill="none"
        stroke="#FF7B7B"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LookFarSvg({ className }: IconSvgProps) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect
        x="10"
        y="12"
        width="44"
        height="40"
        rx="8"
        fill="#BFE8FF"
        stroke={NAVY}
        strokeWidth="3.2"
      />
      <circle cx="42" cy="24" r="6" fill="#FFD166" stroke={NAVY} strokeWidth="2.6" />
      <path
        d="M12 42 L26 30 L36 39 L44 33 L52 42 L52 50 L12 50 Z"
        fill="#69CC3E"
        stroke={NAVY}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <line x1="32" y1="12" x2="32" y2="52" stroke={NAVY} strokeWidth="2.5" />
      <line x1="10" y1="32" x2="54" y2="32" stroke={NAVY} strokeWidth="2.5" />
    </svg>
  );
}

export function StretchHandsSvg({ className }: IconSvgProps) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle cx="32" cy="24" r="9" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
      <path
        d="M14 14 Q22 24 25 32 L39 32 Q42 24 50 14"
        fill="none"
        stroke="#2F80ED"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25 32 L23 52 H41 L39 32 Z"
        fill="#4DA3FF"
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M29 25 Q32 28 35 25"
        fill="none"
        stroke={NAVY}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ParentShieldSvg({ className }: IconSvgProps) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path
        d="M32 8 L52 16 V32 Q52 46 32 56 Q12 46 12 32 V16 Z"
        fill="#EEF6FF"
        stroke={NAVY}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <rect
        x="23"
        y="29"
        width="18"
        height="15"
        rx="4"
        fill="#FFB020"
        stroke={NAVY}
        strokeWidth="2.8"
      />
      <path
        d="M26 29 V24 Q26 18 32 18 Q38 18 38 24 V29"
        fill="none"
        stroke={NAVY}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="32" cy="36" r="2.2" fill={NAVY} />
    </svg>
  );
}

export function ClockBadgeSvg({ className }: IconSvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <circle cx="24" cy="25" r="16" fill="#FFFFFF" stroke={NAVY} strokeWidth="3" />
      <circle cx="24" cy="25" r="12" fill="#FFF7DE" />
      <path
        d="M24 17 V25 L30 29"
        fill="none"
        stroke="#2F80ED"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M12 10 L17 7 M36 10 L31 7" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
