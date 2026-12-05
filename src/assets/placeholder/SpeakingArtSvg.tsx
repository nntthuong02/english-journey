const NAVY = '#1F2A44';

export type AppMenuIconId =
  | 'dialog'
  | 'story'
  | 'phonics'
  | 'games'
  | 'missions'
  | 'pet'
  | 'ioe'
  | 'videos'
  | 'showtell'
  | 'stage'
  | 'all';

export interface AppMenuIconSvgProps {
  kind: AppMenuIconId;
  className?: string;
}

/**
 * Crisp tropical island SVG icons with navy #1F2A44 outline for S01 app-wide navigation menu.
 */
export function AppMenuIconSvg({ kind, className }: AppMenuIconSvgProps) {
  switch (kind) {
    case 'dialog':
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <path
            d="M8 12 Q8 8 12 8 H28 Q32 8 32 12 V22 Q32 26 28 26 H17 L11 31 V26 H12 Q8 26 8 22 Z"
            fill="#80D8FF"
            stroke={NAVY}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M20 20 Q20 17 23 17 H37 Q40 17 40 20 V30 Q40 33 37 33 H35 V38 L29 33 H23 Q20 33 20 30 Z"
            fill="#FFE082"
            stroke={NAVY}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <circle cx="26" cy="25" r="1.8" fill={NAVY} />
          <circle cx="31" cy="25" r="1.8" fill={NAVY} />
          <circle cx="36" cy="25" r="1.8" fill={NAVY} />
        </svg>
      );

    case 'story':
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <path
            d="M7 13 Q15 9 24 14 V38 Q15 34 7 37 Z"
            fill="#FFF3C4"
            stroke={NAVY}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M41 13 Q33 9 24 14 V38 Q33 34 41 37 Z"
            fill="#FFFFFF"
            stroke={NAVY}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M12 20 H19 M12 26 H19 M29 20 H36 M29 26 H35"
            stroke="#2F80ED"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M24 5 L26 9.5 L31 10 L27.5 13 L28.5 18 L24 15.5 L19.5 18 L20.5 13 L17 10 L22 9.5 Z"
            fill="#FFB020"
            stroke={NAVY}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'phonics':
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <rect
            x="6"
            y="14"
            width="18"
            height="18"
            rx="5"
            fill="#FF9E9E"
            stroke={NAVY}
            strokeWidth="2.6"
          />
          <rect
            x="24"
            y="18"
            width="18"
            height="18"
            rx="5"
            fill="#90E0EF"
            stroke={NAVY}
            strokeWidth="2.6"
          />
          <path
            d="M12 26 L15 19 L18 26 M13 24 H17"
            fill="none"
            stroke={NAVY}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M30 23 H34.5 Q36.5 23 36.5 25 Q36.5 27 34.5 27 H30 V23 Z M30 27 H35 Q37 27 37 29.5 Q37 31.5 35 31.5 H30 V27 Z"
            fill="none"
            stroke={NAVY}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M29 10 Q34 6 39 10"
            fill="none"
            stroke="#9B51E0"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'games':
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <path
            d="M11 16 H37 Q43 16 43 24 Q43 34 36 35 Q32 35 29 30 H19 Q16 35 12 35 Q5 34 5 24 Q5 16 11 16 Z"
            fill="#B892FF"
            stroke={NAVY}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M15 21 V29 M11 25 H19"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="33" cy="22" r="2.2" fill="#FFE066" stroke={NAVY} strokeWidth="1.5" />
          <circle cx="37" cy="26" r="2.2" fill="#70E000" stroke={NAVY} strokeWidth="1.5" />
        </svg>
      );

    case 'missions':
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <path
            d="M8 22 L24 9 L40 22 V39 Q40 41 38 41 H10 Q8 41 8 39 Z"
            fill="#FFF1C9"
            stroke={NAVY}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M6 23 L24 8 L42 23"
            fill="none"
            stroke="#FF7B54"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="19"
            y="26"
            width="10"
            height="15"
            rx="3"
            fill="#69CC3E"
            stroke={NAVY}
            strokeWidth="2.4"
          />
          <path
            d="M21.5 33.5 L23.5 35.5 L27 31.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'pet':
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <ellipse cx="22" cy="29" rx="13" ry="10" fill="#69CC3E" stroke={NAVY} strokeWidth="2.6" />
          <path
            d="M14 27 Q22 21 30 27"
            fill="none"
            stroke={NAVY}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="37" cy="23" r="7" fill="#A7F3A0" stroke={NAVY} strokeWidth="2.6" />
          <circle cx="39" cy="21.5" r="1.7" fill={NAVY} />
          <path
            d="M36 25.5 Q38.5 27.5 41 25.5"
            fill="none"
            stroke={NAVY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M15 37 L13 42 M29 37 L31 42"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M33 15 L36 10 L39 14 L42 11 L41 17 Z"
            fill="#FFB020"
            stroke={NAVY}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'ioe':
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <path
            d="M14 10 H34 V20 Q34 30 24 31 Q14 30 14 20 Z"
            fill="#FFD166"
            stroke={NAVY}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M14 14 H8 Q8 23 14 23 M34 14 H40 Q40 23 34 23"
            fill="none"
            stroke={NAVY}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <rect
            x="21"
            y="31"
            width="6"
            height="6"
            fill="#FFB020"
            stroke={NAVY}
            strokeWidth="2.4"
          />
          <rect
            x="15"
            y="37"
            width="18"
            height="5"
            rx="2.5"
            fill="#2F80ED"
            stroke={NAVY}
            strokeWidth="2.4"
          />
          <path
            d="M24 14 L25.6 17.5 L29.5 18 L26.6 20.6 L27.4 24.4 L24 22.5 L20.6 24.4 L21.4 20.6 L18.5 18 L22.4 17.5 Z"
            fill="#FFFFFF"
            stroke={NAVY}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'videos':
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <rect
            x="6"
            y="10"
            width="36"
            height="28"
            rx="8"
            fill="#4DA3FF"
            stroke={NAVY}
            strokeWidth="2.6"
          />
          <rect x="10" y="14" width="28" height="20" rx="5" fill="#EAF6FF" />
          <path
            d="M20 18 L31 24 L20 30 Z"
            fill="#FF6B6B"
            stroke={NAVY}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'showtell':
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <rect
            x="18"
            y="8"
            width="12"
            height="19"
            rx="6"
            fill="#FF8FA3"
            stroke={NAVY}
            strokeWidth="2.6"
          />
          <path
            d="M13 21 Q13 31 24 31 Q35 31 35 21"
            fill="none"
            stroke={NAVY}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M24 31 V39 M16 39 H32"
            stroke={NAVY}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="10" cy="14" r="2.2" fill="#FFB020" />
          <circle cx="38" cy="12" r="2.5" fill="#27AE60" />
        </svg>
      );

    case 'stage':
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <rect
            x="6"
            y="9"
            width="36"
            height="30"
            rx="6"
            fill="#FFF3C4"
            stroke={NAVY}
            strokeWidth="2.6"
          />
          <path
            d="M6 9 H18 Q18 23 8 30 V9 Z"
            fill="#FF6B6B"
            stroke={NAVY}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M42 9 H30 Q30 23 40 30 V9 Z"
            fill="#FF6B6B"
            stroke={NAVY}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M24 16 L26.5 21.5 L32.5 22 L28 26 L29.5 32 L24 29 L18.5 32 L20 26 L15.5 22 L21.5 21.5 Z"
            fill="#FFB020"
            stroke={NAVY}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'all':
    default:
      return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <rect x="7" y="7" width="14" height="14" rx="4" fill="#4DA3FF" stroke={NAVY} strokeWidth="2.6" />
          <rect x="27" y="7" width="14" height="14" rx="4" fill="#FFB020" stroke={NAVY} strokeWidth="2.6" />
          <rect x="7" y="27" width="14" height="14" rx="4" fill="#69CC3E" stroke={NAVY} strokeWidth="2.6" />
          <rect x="27" y="27" width="14" height="14" rx="4" fill="#FF8FA3" stroke={NAVY} strokeWidth="2.6" />
        </svg>
      );
  }
}

export interface VideoStageSvgProps {
  title: string;
  speakerLabel?: string | null;
  isPlaying?: boolean;
  isMuted?: boolean;
  isRecording?: boolean;
  className?: string;
}

/**
 * Interactive preview stage SVG for S29 when playing sample/non-YouTube shadowing segments.
 */
export function VideoStageSvg({
  title,
  speakerLabel,
  isPlaying = false,
  isMuted = false,
  isRecording = false,
  className,
}: VideoStageSvgProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 640 320"
      role="img"
      aria-label={`Sân khấu video ${title}`}
    >
      <defs>
        <linearGradient id="vidSkyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9BE3FF" />
          <stop offset="68%" stopColor="#D7F4FF" />
          <stop offset="100%" stopColor="#72D6A0" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="640" height="320" rx="20" fill="url(#vidSkyGrad)" />
      {/* Sun & Clouds */}
      <circle cx="556" cy="64" r="34" fill="#FFD166" stroke={NAVY} strokeWidth="3.5" />
      <path
        d="M84 68 Q94 46 118 52 Q132 36 156 48 Q176 48 180 68 Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M350 56 Q362 40 382 46 Q396 34 416 44 Q430 44 434 56 Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Tropical Island Hill */}
      <path
        d="M0 248 Q160 202 320 232 Q490 256 640 218 V320 H0 Z"
        fill="#69CC3E"
        stroke={NAVY}
        strokeWidth="3.5"
      />
      {/* Left Character (Turtle Explorer) */}
      <g transform="translate(132 130)">
        <ellipse cx="52" cy="78" rx="44" ry="34" fill="#46B849" stroke={NAVY} strokeWidth="3.5" />
        <path d="M22 72 Q52 46 82 72" fill="none" stroke={NAVY} strokeWidth="2.6" />
        <circle cx="96" cy="54" r="24" fill="#A8F0A5" stroke={NAVY} strokeWidth="3.5" />
        <circle cx="104" cy="48" r="3.8" fill={NAVY} />
        <path
          d="M94 62 Q102 68 110 61"
          fill="none"
          stroke={NAVY}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Sun hat */}
        <ellipse cx="96" cy="34" rx="26" ry="7" fill="#FFB020" stroke={NAVY} strokeWidth="3" />
        <path d="M80 32 Q96 14 112 32 Z" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
      </g>
      {/* Right Character (Island Bird Friend) */}
      <g transform="translate(388 126)">
        <ellipse cx="64" cy="72" rx="34" ry="40" fill="#4DA3FF" stroke={NAVY} strokeWidth="3.5" />
        <ellipse cx="64" cy="80" rx="20" ry="26" fill="#EAF6FF" />
        <circle cx="52" cy="54" r="4" fill={NAVY} />
        <circle cx="76" cy="54" r="4" fill={NAVY} />
        <path
          d="M58 63 L64 71 L70 63 Z"
          fill="#FFB020"
          stroke={NAVY}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      </g>
      {/* Speech Bubble */}
      <rect
        x="212"
        y="76"
        width="216"
        height="64"
        rx="20"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth="3.2"
      />
      <circle cx="258" cy="108" r="6" fill={isPlaying ? '#2F80ED' : '#FFB020'} />
      <circle cx="288" cy="108" r="6" fill={isPlaying ? '#27AE60' : '#FFB020'} />
      <circle cx="318" cy="108" r="6" fill={isPlaying ? '#FF7B7B' : '#FFB020'} />
      <text
        x="342"
        y="114"
        fontFamily="Nunito, sans-serif"
        fontSize="18"
        fontWeight="800"
        fill={NAVY}
      >
        {isRecording ? 'Đang ghi!' : isMuted ? 'Tắt tiếng' : speakerLabel ? speakerLabel : 'Shadow!'}
      </text>
    </svg>
  );
}

export function VideoBlockedSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 180 120" aria-hidden="true" focusable="false">
      <rect
        x="18"
        y="16"
        width="144"
        height="88"
        rx="16"
        fill="#FFF3E0"
        stroke={NAVY}
        strokeWidth="3.5"
      />
      <rect
        x="42"
        y="34"
        width="96"
        height="52"
        rx="12"
        fill="#FF6B6B"
        stroke={NAVY}
        strokeWidth="3"
      />
      <path d="M80 48 L104 60 L80 72 Z" fill="#FFFFFF" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="136" cy="30" r="14" fill="#FFB020" stroke={NAVY} strokeWidth="3" />
      <path d="M131 35 L141 25 M133 25 H141 V33" fill="none" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function VideoOfflineSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 180 120" aria-hidden="true" focusable="false">
      <path
        d="M42 84 Q24 84 24 68 Q24 52 40 50 Q46 28 74 28 Q98 28 108 46 Q124 44 134 54 Q154 54 154 70 Q154 84 136 84 Z"
        fill="#E6F4FF"
        stroke={NAVY}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M70 64 Q90 50 110 64 M78 73 Q90 64 102 73"
        fill="none"
        stroke="#5B6478"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <line x1="66" y1="78" x2="114" y2="48" stroke="#EB5757" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function VideoThumbSvg({ accent = '#77C7F2', className }: { accent?: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 240 136" aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="236" height="132" rx="16" fill={accent} stroke={NAVY} strokeWidth="3" />
      <path
        d="M4 104 Q60 82 120 98 Q180 114 236 92 V132 H4 Z"
        fill="#69CC3E"
        stroke={NAVY}
        strokeWidth="2.6"
      />
      <circle cx="44" cy="34" r="14" fill="#FFD166" stroke={NAVY} strokeWidth="2.6" />
      <circle cx="120" cy="64" r="24" fill="#FFFFFF" stroke={NAVY} strokeWidth="3" />
      <path
        d="M113 53 L133 64 L113 75 Z"
        fill="#FF6B6B"
        stroke={NAVY}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ShowTellStageSvg({
  accent = '#77C7F2',
  isRecording = false,
  className,
}: {
  accent?: string;
  isRecording?: boolean;
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 240 176" aria-hidden="true" focusable="false">
      <rect x="6" y="6" width="228" height="164" rx="22" fill="#FFF9EC" stroke={NAVY} strokeWidth="3.2" />
      <rect x="22" y="20" width="196" height="108" rx="14" fill={accent} stroke={NAVY} strokeWidth="2.8" />
      <circle cx="120" cy="66" r="26" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
      <circle cx="111" cy="62" r="3" fill={NAVY} />
      <circle cx="129" cy="62" r="3" fill={NAVY} />
      <path d="M112 74 Q120 82 128 74" fill="none" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M90 124 Q90 96 120 96 Q150 96 150 124 Z" fill="#2F80ED" stroke={NAVY} strokeWidth="3" />
      {/* Microphone stand */}
      <rect
        x="170"
        y="76"
        width="16"
        height="26"
        rx="8"
        fill={isRecording ? '#EB5757' : '#FF8FA3'}
        stroke={NAVY}
        strokeWidth="2.6"
      />
      <path d="M178 102 V128 M168 128 H188" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
      {/* Base */}
      <rect x="48" y="138" width="144" height="16" rx="8" fill="#FFB020" stroke={NAVY} strokeWidth="2.8" />
    </svg>
  );
}

export function StageCurtainSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 260 156" aria-hidden="true" focusable="false">
      <rect x="6" y="8" width="248" height="140" rx="20" fill="#FFF3C4" stroke={NAVY} strokeWidth="3.2" />
      {/* Spotlight triangle */}
      <path d="M130 12 L74 134 H186 Z" fill="rgba(255, 215, 102, 0.42)" />
      {/* Left & Right Curtains */}
      <path
        d="M8 10 H72 Q68 78 24 126 H8 Z"
        fill="#FF6B6B"
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M252 10 H188 Q192 78 236 126 H252 Z"
        fill="#FF6B6B"
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Top Curtain Valance */}
      <path
        d="M8 10 H252 V34 Q210 46 170 30 Q130 46 90 30 Q50 46 8 34 Z"
        fill="#EB5757"
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Stage Floor */}
      <rect x="8" y="122" width="244" height="24" rx="8" fill="#FFB020" stroke={NAVY} strokeWidth="3" />
      {/* Center Star Performer */}
      <path
        d="M130 48 L139 67 L160 70 L145 84 L149 105 L130 95 L111 105 L115 84 L100 70 L121 67 Z"
        fill="#FFD166"
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StarRatingSvg({ filled, className }: { filled: boolean; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 36 36" aria-hidden="true" focusable="false">
      <path
        d="M18 3.5 L22.4 12.4 L32.2 13.8 L25.1 20.7 L26.8 30.5 L18 25.9 L9.2 30.5 L10.9 20.7 L3.8 13.8 L13.6 12.4 Z"
        fill={filled ? '#FFB020' : '#EEF3FA'}
        stroke={NAVY}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AudioWaveSvg({ active = false, className }: { active?: boolean; className?: string }) {
  const heights = [12, 22, 30, 18, 28, 20, 14];
  return (
    <svg className={className} viewBox="0 0 112 36" aria-hidden="true" focusable="false">
      {heights.map((h, idx) => {
        const x = 6 + idx * 15;
        const y = Math.round((36 - h) / 2);
        return (
          <rect
            key={x}
            x={x}
            y={y}
            width="8"
            height={h}
            rx="4"
            fill={active ? (idx % 2 === 0 ? '#2F80ED' : '#FFB020') : '#B6C9E2'}
            stroke={NAVY}
            strokeWidth="1.8"
          />
        );
      })}
    </svg>
  );
}

export function ShowTellPhotoSvg({
  label = 'Ảnh của bé',
  accent = '#9EC9FF',
  className,
}: {
  label?: string;
  accent?: string;
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 240 176" role="img" aria-label={label}>
      <rect x="14" y="10" width="212" height="156" rx="20" fill="#FFFFFF" stroke={NAVY} strokeWidth="3.2" />
      <rect x="28" y="24" width="184" height="106" rx="14" fill={accent} stroke={NAVY} strokeWidth="2.8" />
      <circle cx="64" cy="56" r="16" fill="#FFD166" stroke={NAVY} strokeWidth="2.6" />
      <path
        d="M30 108 L82 68 L126 102 L158 76 L210 112 V128 H30 Z"
        fill="#69CC3E"
        stroke={NAVY}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <circle cx="174" cy="144" r="14" fill="#FFB020" stroke={NAVY} strokeWidth="2.6" />
      <circle cx="174" cy="144" r="5" fill="#FFFFFF" stroke={NAVY} strokeWidth="2" />
      <rect x="34" y="138" width="112" height="14" rx="7" fill="#EAF4FF" stroke={NAVY} strokeWidth="2" />
    </svg>
  );
}
