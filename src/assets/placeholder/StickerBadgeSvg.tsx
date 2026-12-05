export interface StickerBadgeSvgProps {
  topicId?: string;
  accentColor?: string;
  label?: string;
  className?: string;
}

/**
 * Tropical island sticker illustration drawn with crisp navy-outlined SVG paths.
 * Used as a placeholder until real sticker raster assets are supplied.
 */
export function StickerBadgeSvg({
  topicId = 't05',
  accentColor = '#77C7F2',
  label,
  className,
}: StickerBadgeSvgProps) {
  const badgeCode = topicId.toUpperCase();

  return (
    <svg
      className={className}
      viewBox="0 0 160 160"
      role="img"
      aria-label={label ?? `Sticker chủ đề ${badgeCode}`}
      focusable="false"
    >
      {/* Scalloped tropical sticker backing */}
      <circle cx="80" cy="80" r="68" fill="#FFF4CC" stroke="#1F2A44" strokeWidth="5" />
      <circle cx="80" cy="80" r="58" fill={accentColor} stroke="#1F2A44" strokeWidth="4" />
      {/* Ocean wave */}
      <path
        d="M28 96 Q54 84 80 96 T132 96 L128 118 Q80 140 32 118 Z"
        fill="#2F80ED"
        stroke="#1F2A44"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Sand dune */}
      <path
        d="M36 96 Q80 76 124 96 Q104 114 56 114 Z"
        fill="#FFD166"
        stroke="#1F2A44"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Palm trunk */}
      <path
        d="M78 88 Q84 62 74 44"
        fill="none"
        stroke="#8D5524"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M78 88 Q84 62 74 44"
        fill="none"
        stroke="#1F2A44"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Palm leaves */}
      <path
        d="M74 44 Q52 34 42 50 Q58 54 74 46 Z"
        fill="#27AE60"
        stroke="#1F2A44"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M74 44 Q98 30 112 46 Q94 52 74 46 Z"
        fill="#27AE60"
        stroke="#1F2A44"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M74 44 Q74 22 92 24 Q86 38 74 44 Z"
        fill="#4CD084"
        stroke="#1F2A44"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Cheerful star */}
      <path
        d="M112 48 L116 57 L126 58 L119 65 L121 75 L112 70 L103 75 L105 65 L98 58 L108 57 Z"
        fill="#FFB020"
        stroke="#1F2A44"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Small hibiscus accent */}
      <circle cx="48" cy="116" r="9" fill="#FF6B7D" stroke="#1F2A44" strokeWidth="3" />
      <circle cx="48" cy="116" r="3" fill="#FFD166" />
      {/* Topic ribbon */}
      <rect
        x="52"
        y="112"
        width="56"
        height="24"
        rx="12"
        fill="#FFFFFF"
        stroke="#1F2A44"
        strokeWidth="3"
      />
      <text
        x="80"
        y="129"
        textAnchor="middle"
        fill="#1F2A44"
        fontFamily="'Baloo 2', sans-serif"
        fontSize="14"
        fontWeight="800"
      >
        {badgeCode}
      </text>
    </svg>
  );
}
