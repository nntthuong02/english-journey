const NAVY = '#1F2A44';

export interface StoryUiSvgProps {
  className?: string;
}

export function BranchWhoSvg({ className }: StoryUiSvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <circle cx="24" cy="17" r="9" fill="#FFD166" stroke={NAVY} strokeWidth="2.8" />
      <path
        d="M10 40 Q13 28 24 28 Q35 28 38 40 Z"
        fill="#4DA3FF"
        stroke={NAVY}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BranchWhereSvg({ className }: StoryUiSvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path
        d="M24 6 C16 6 10 12 10 20 C10 30 24 42 24 42 C24 42 38 30 38 20 C38 12 32 6 24 6 Z"
        fill="#27AE60"
        stroke={NAVY}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="19" r="5.5" fill="#FFF9EC" stroke={NAVY} strokeWidth="2.6" />
    </svg>
  );
}

export function BranchWhatSvg({ className }: StoryUiSvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path
        d="M24 6 L29 17 L41 19 L32 27 L34 39 L24 33 L14 39 L16 27 L7 19 L19 17 Z"
        fill="#FFB020"
        stroke={NAVY}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BranchFeelingSvg({ className }: StoryUiSvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path
        d="M24 40 C24 40 8 29 8 18 C8 12 13 8 18 8 C21 8 23 10 24 12 C25 10 27 8 30 8 C35 8 40 12 40 18 C40 29 24 40 24 40 Z"
        fill="#FF7B9C"
        stroke={NAVY}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PrintPdfSvg({ className }: StoryUiSvgProps) {
  return (
    <svg className={className} viewBox="0 0 36 36" aria-hidden="true" focusable="false">
      <rect
        x="9"
        y="5"
        width="18"
        height="10"
        rx="2"
        fill="#FFF9EC"
        stroke={NAVY}
        strokeWidth="2.4"
      />
      <rect
        x="5"
        y="13"
        width="26"
        height="14"
        rx="4"
        fill="#77C7F2"
        stroke={NAVY}
        strokeWidth="2.4"
      />
      <rect
        x="10"
        y="21"
        width="16"
        height="10"
        rx="2"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth="2.4"
      />
      <circle cx="25" cy="18" r="1.8" fill={NAVY} />
    </svg>
  );
}

export function BookPageSvg({ className }: StoryUiSvgProps) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path
        d="M6 10 Q13 8 20 12 Q27 8 34 10 V31 Q27 29 20 33 Q13 29 6 31 Z"
        fill="#FFF9EC"
        stroke={NAVY}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <line x1="20" y1="12" x2="20" y2="33" stroke={NAVY} strokeWidth="2.4" />
    </svg>
  );
}

export function QuizChoiceVisualSvg({ type, className }: StoryUiSvgProps & { type: string }) {
  const lower = type.toLowerCase();
  if (lower === 'who') return <BranchWhoSvg className={className} />;
  if (lower === 'where') return <BranchWhereSvg className={className} />;
  if (lower === 'feeling') return <BranchFeelingSvg className={className} />;
  if (lower === 'how_many') {
    return (
      <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <rect
          x="7"
          y="10"
          width="14"
          height="14"
          rx="4"
          fill="#FF7B7B"
          stroke={NAVY}
          strokeWidth="2.6"
        />
        <rect
          x="27"
          y="10"
          width="14"
          height="14"
          rx="4"
          fill="#FFD166"
          stroke={NAVY}
          strokeWidth="2.6"
        />
        <rect
          x="17"
          y="26"
          width="14"
          height="14"
          rx="4"
          fill="#4DA3FF"
          stroke={NAVY}
          strokeWidth="2.6"
        />
      </svg>
    );
  }
  return <BranchWhatSvg className={className} />;
}
