import type { ReactNode } from 'react';

const NAVY = '#1F2A44';

export interface StorySceneSvgProps {
  storyId: string;
  topicId: string;
  pageNumber: number;
  pageText: string;
  title?: string;
  className?: string;
}

function renderStoryProp(storyId: string, pageNumber: number, textLower: string): ReactNode {
  const id = storyId.toLowerCase();

  // Specific iconic stories first so their 4 pages illustrate the exact sequence
  if (id.includes('lost_pencil')) {
    if (pageNumber === 1) {
      return (
        <g>
          <rect
            x="96"
            y="138"
            width="208"
            height="24"
            rx="8"
            fill="#E39D5C"
            stroke={NAVY}
            strokeWidth="3.5"
          />
          <rect
            x="122"
            y="162"
            width="16"
            height="44"
            fill="#A86434"
            stroke={NAVY}
            strokeWidth="3"
          />
          <rect
            x="262"
            y="162"
            width="16"
            height="44"
            fill="#A86434"
            stroke={NAVY}
            strokeWidth="3"
          />
          {/* Blue book */}
          <rect
            x="208"
            y="114"
            width="66"
            height="24"
            rx="5"
            fill="#2F80ED"
            stroke={NAVY}
            strokeWidth="3"
          />
          {/* Yellow pencil on desk */}
          <g transform="translate(128, 120) rotate(-6)">
            <rect
              x="0"
              y="0"
              width="58"
              height="14"
              rx="4"
              fill="#FFD166"
              stroke={NAVY}
              strokeWidth="3"
            />
            <polygon
              points="58,0 72,7 58,14"
              fill="#FFE7C2"
              stroke={NAVY}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <polygon points="67,4.5 72,7 67,9.5" fill={NAVY} />
            <rect
              x="-8"
              y="0"
              width="10"
              height="14"
              rx="3"
              fill="#FF7B9C"
              stroke={NAVY}
              strokeWidth="3"
            />
          </g>
        </g>
      );
    }
    if (pageNumber === 2) {
      return (
        <g>
          <rect
            x="96"
            y="148"
            width="208"
            height="22"
            rx="8"
            fill="#E39D5C"
            stroke={NAVY}
            strokeWidth="3.5"
          />
          {/* Lifted blue book & magnifying peek */}
          <g transform="translate(154, 108) rotate(-14)">
            <rect
              x="0"
              y="0"
              width="88"
              height="26"
              rx="6"
              fill="#2F80ED"
              stroke={NAVY}
              strokeWidth="3.2"
            />
            <line
              x1="12"
              y1="8"
              x2="74"
              y2="8"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
          <circle cx="198" cy="138" r="14" fill="#FFF9EC" stroke={NAVY} strokeWidth="3" />
          <text x="198" y="143" textAnchor="middle" fontSize="16" fontWeight="800" fill={NAVY}>
            ?
          </text>
        </g>
      );
    }
    if (pageNumber === 3) {
      return (
        <g>
          {/* Red/blue school bag */}
          <rect
            x="148"
            y="88"
            width="96"
            height="96"
            rx="20"
            fill="#FF7B7B"
            stroke={NAVY}
            strokeWidth="3.5"
          />
          <path
            d="M174 88 V72 Q196 58 218 72 V88"
            fill="none"
            stroke={NAVY}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <rect
            x="166"
            y="124"
            width="60"
            height="40"
            rx="10"
            fill="#FFD166"
            stroke={NAVY}
            strokeWidth="3"
          />
          {/* Question cloud beside bag */}
          <circle cx="274" cy="108" r="18" fill="#FFFFFF" stroke={NAVY} strokeWidth="3" />
          <text x="274" y="114" textAnchor="middle" fontSize="18" fontWeight="800" fill="#2F80ED">
            ?
          </text>
        </g>
      );
    }
    return (
      <g>
        {/* Open bag with happy yellow pencil peeking out */}
        <rect
          x="144"
          y="96"
          width="112"
          height="92"
          rx="20"
          fill="#FF7B7B"
          stroke={NAVY}
          strokeWidth="3.5"
        />
        <ellipse cx="200" cy="100" rx="44" ry="12" fill="#4A2E1B" stroke={NAVY} strokeWidth="3" />
        <g transform="translate(194, 52) rotate(12)">
          <rect
            x="0"
            y="12"
            width="16"
            height="52"
            rx="4"
            fill="#FFD166"
            stroke={NAVY}
            strokeWidth="3"
          />
          <polygon
            points="0,12 8,0 16,12"
            fill="#FFE7C2"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <polygon points="5,4 8,0 11,4" fill={NAVY} />
        </g>
        <path
          d="M274 72 L278 82 L288 86 L278 90 L274 100 L270 90 L260 86 L270 82 Z"
          fill="#FFB020"
          stroke={NAVY}
          strokeWidth="2.5"
        />
      </g>
    );
  }

  if (id.includes('small_puppy') || textLower.includes('puppy')) {
    const puppyX = pageNumber === 1 ? 116 : pageNumber === 2 ? 156 : pageNumber === 3 ? 210 : 148;
    const ballX = pageNumber === 1 ? 268 : pageNumber === 2 ? 276 : pageNumber === 3 ? 246 : 236;
    return (
      <g>
        {/* Puppy */}
        <g transform={`translate(${puppyX}, 102)`}>
          <ellipse cx="32" cy="54" rx="26" ry="18" fill="#E89E54" stroke={NAVY} strokeWidth="3.2" />
          <ellipse
            cx="10"
            cy="24"
            rx="8"
            ry="15"
            transform="rotate(14 10 24)"
            fill="#B5682D"
            stroke={NAVY}
            strokeWidth="3"
          />
          <ellipse
            cx="48"
            cy="24"
            rx="8"
            ry="15"
            transform="rotate(-14 48 24)"
            fill="#B5682D"
            stroke={NAVY}
            strokeWidth="3"
          />
          <circle cx="29" cy="24" r="22" fill="#F6B872" stroke={NAVY} strokeWidth="3.2" />
          <ellipse cx="29" cy="31" rx="10" ry="7" fill="#FFF3DF" />
          <circle cx="22" cy="22" r="3" fill={NAVY} />
          <circle cx="36" cy="22" r="3" fill={NAVY} />
          <ellipse cx="29" cy="29" rx="4" ry="2.8" fill={NAVY} />
          <path
            d="M24 35 Q29 40 34 35"
            fill="none"
            stroke={NAVY}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
        {/* Blue ball */}
        <circle cx={ballX} cy="144" r="28" fill="#2F80ED" stroke={NAVY} strokeWidth="3.5" />
        <path
          d={`M${ballX - 24} 134 Q${ballX} 152 ${ballX + 24} 134`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx={ballX - 8} cy="130" r="5" fill="#77C7F2" />
      </g>
    );
  }

  if (textLower.includes('lion')) {
    const sleeping = textLower.includes('sleep') || pageNumber >= 3;
    return (
      <g transform="translate(148, 86)">
        <circle cx="52" cy="54" r="40" fill="#E67E22" stroke={NAVY} strokeWidth="3.5" />
        <circle cx="52" cy="54" r="26" fill="#FFD166" stroke={NAVY} strokeWidth="3.2" />
        {sleeping ? (
          <g>
            <path
              d="M40 50 Q45 55 50 50"
              fill="none"
              stroke={NAVY}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M56 50 Q61 55 66 50"
              fill="none"
              stroke={NAVY}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <text x="98" y="24" fontSize="20" fontWeight="800" fill="#2F80ED">
              Zzz
            </text>
          </g>
        ) : (
          <g>
            <circle cx="44" cy="50" r="3" fill={NAVY} />
            <circle cx="60" cy="50" r="3" fill={NAVY} />
          </g>
        )}
        <polygon points="48,58 56,58 52,64" fill={NAVY} />
      </g>
    );
  }

  if (textLower.includes('rabbit') || textLower.includes('carrot')) {
    return (
      <g>
        <g transform="translate(116, 84)">
          <ellipse cx="32" cy="74" rx="22" ry="20" fill="#FFFFFF" stroke={NAVY} strokeWidth="3.2" />
          <ellipse cx="22" cy="24" rx="8" ry="22" fill="#FFFFFF" stroke={NAVY} strokeWidth="3" />
          <ellipse cx="42" cy="24" rx="8" ry="22" fill="#FFFFFF" stroke={NAVY} strokeWidth="3" />
          <circle cx="32" cy="48" r="20" fill="#FFFFFF" stroke={NAVY} strokeWidth="3.2" />
          <circle cx="25" cy="45" r="2.8" fill={NAVY} />
          <circle cx="39" cy="45" r="2.8" fill={NAVY} />
          <circle cx="32" cy="52" r="3" fill="#FF7B9C" />
        </g>
        {/* Big carrot */}
        <g transform="translate(230, 114) rotate(22)">
          <path
            d="M12 0 L38 14 L12 66 Z"
            fill="#FF8C2E"
            stroke={NAVY}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M20 4 Q16 -14 26 -16 M26 6 Q32 -12 40 -8"
            fill="none"
            stroke="#27AE60"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      </g>
    );
  }

  if (textLower.includes('cat') || textLower.includes('box')) {
    return (
      <g>
        <rect
          x="144"
          y="106"
          width="112"
          height="78"
          rx="10"
          fill="#E39D5C"
          stroke={NAVY}
          strokeWidth="3.5"
        />
        <path d="M144 106 L124 88 H186 L200 106 Z" fill="#F0B97A" stroke={NAVY} strokeWidth="3" />
        <path d="M256 106 L276 88 H214 L200 106 Z" fill="#F0B97A" stroke={NAVY} strokeWidth="3" />
        {pageNumber !== 3 ? (
          <g transform="translate(174, 58)">
            <polygon
              points="8,24 14,4 24,18"
              fill="#FFB86C"
              stroke={NAVY}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <polygon
              points="44,24 38,4 28,18"
              fill="#FFB86C"
              stroke={NAVY}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <circle cx="26" cy="30" r="20" fill="#FFD19C" stroke={NAVY} strokeWidth="3" />
            <circle cx="20" cy="28" r="2.6" fill={NAVY} />
            <circle cx="32" cy="28" r="2.6" fill={NAVY} />
            <circle cx="26" cy="34" r="2.6" fill="#FF7B9C" />
          </g>
        ) : null}
      </g>
    );
  }

  if (textLower.includes('kite') || textLower.includes('windy')) {
    return (
      <g>
        <g
          transform={`translate(${140 + pageNumber * 20}, ${76 - (pageNumber % 2) * 14}) rotate(14)`}
        >
          <polygon
            points="34,0 68,36 34,82 0,36"
            fill="#FF6B6B"
            stroke={NAVY}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <polygon points="34,0 68,36 34,36" fill="#FFD166" stroke={NAVY} strokeWidth="2.5" />
          <polygon points="0,36 34,36 34,82" fill="#4DA3FF" stroke={NAVY} strokeWidth="2.5" />
          <path
            d="M34 82 Q24 104 42 122 Q56 138 36 154"
            fill="none"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      </g>
    );
  }

  if (textLower.includes('circle') || textLower.includes('square') || textLower.includes('shape')) {
    return (
      <g>
        <circle cx="118" cy="128" r="28" fill="#FF7B7B" stroke={NAVY} strokeWidth="3.2" />
        <rect
          x="172"
          y="100"
          width="54"
          height="54"
          rx="8"
          fill="#4DA3FF"
          stroke={NAVY}
          strokeWidth="3.2"
        />
        <polygon
          points="282,98 312,154 252,154"
          fill="#FFD166"
          stroke={NAVY}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {pageNumber >= 2 ? (
          <path
            d="M200 62 L206 74 L219 76 L209 85 L212 98 L200 92 L188 98 L191 85 L181 76 L194 74 Z"
            fill="#FFB020"
            stroke={NAVY}
            strokeWidth="3"
          />
        ) : null}
      </g>
    );
  }

  if (textLower.includes('block') || textLower.includes('count')) {
    const blocks = Math.min(5, pageNumber + 1);
    const colors = ['#FF7B7B', '#FFD166', '#4DA3FF', '#27AE60', '#9B51E0'];
    return (
      <g>
        {Array.from({ length: blocks }).map((_, idx) => (
          <g key={idx} transform={`translate(${90 + idx * 46}, ${126 - (idx % 2) * 18})`}>
            <rect
              x="0"
              y="0"
              width="38"
              height="38"
              rx="7"
              fill={colors[idx]}
              stroke={NAVY}
              strokeWidth="3"
            />
            <text x="19" y="25" textAnchor="middle" fontSize="18" fontWeight="800" fill="#FFFFFF">
              {idx + 1}
            </text>
          </g>
        ))}
      </g>
    );
  }

  if (textLower.includes('bus')) {
    return (
      <g transform={`translate(${78 + pageNumber * 18}, 88)`}>
        <rect
          x="0"
          y="10"
          width="176"
          height="78"
          rx="16"
          fill="#EB5757"
          stroke={NAVY}
          strokeWidth="3.5"
        />
        <rect
          x="16"
          y="24"
          width="40"
          height="28"
          rx="6"
          fill="#DDF4FF"
          stroke={NAVY}
          strokeWidth="2.8"
        />
        <rect
          x="66"
          y="24"
          width="40"
          height="28"
          rx="6"
          fill="#DDF4FF"
          stroke={NAVY}
          strokeWidth="2.8"
        />
        <rect
          x="116"
          y="24"
          width="44"
          height="28"
          rx="6"
          fill="#DDF4FF"
          stroke={NAVY}
          strokeWidth="2.8"
        />
        <circle cx="42" cy="90" r="15" fill={NAVY} />
        <circle cx="42" cy="90" r="6" fill="#FFFFFF" />
        <circle cx="136" cy="90" r="15" fill={NAVY} />
        <circle cx="136" cy="90" r="6" fill="#FFFFFF" />
      </g>
    );
  }

  if (textLower.includes('swim') || textLower.includes('duck')) {
    return (
      <g>
        <ellipse
          cx="200"
          cy="162"
          rx="126"
          ry="26"
          fill="#4DA3FF"
          stroke={NAVY}
          strokeWidth="3.2"
        />
        <g transform={`translate(${146 + pageNumber * 12}, 98)`}>
          <circle cx="38" cy="46" r="22" fill="#FFE055" stroke={NAVY} strokeWidth="3" />
          <circle cx="52" cy="24" r="16" fill="#FFE055" stroke={NAVY} strokeWidth="3" />
          <circle cx="57" cy="21" r="2.5" fill={NAVY} />
          <polygon
            points="66,24 80,28 66,33"
            fill="#FF8C2E"
            stroke={NAVY}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>
      </g>
    );
  }

  if (textLower.includes('rain') || textLower.includes('boots')) {
    return (
      <g>
        <path
          d="M132 48 Q154 24 184 42 Q208 24 238 42 Q264 42 264 64 H116 Q116 48 132 48 Z"
          fill="#9BB5D6"
          stroke={NAVY}
          strokeWidth="3"
        />
        <path
          d="M150 76 L144 92 M186 74 L180 90 M222 76 L216 92 M250 74 L244 90"
          stroke="#2F80ED"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Yellow rain boots */}
        <path
          d="M144 114 H172 V154 H188 Q196 154 196 164 V170 H144 Z"
          fill="#FFD166"
          stroke={NAVY}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M214 114 H242 V154 H258 Q266 154 266 164 V170 H214 Z"
          fill="#FFD166"
          stroke={NAVY}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (textLower.includes('book') || textLower.includes('library')) {
    return (
      <g>
        <rect
          x="120"
          y="96"
          width="160"
          height="80"
          rx="12"
          fill="#FFF9EC"
          stroke={NAVY}
          strokeWidth="3.5"
        />
        <line x1="200" y1="96" x2="200" y2="176" stroke={NAVY} strokeWidth="3" />
        <line
          x1="136"
          y1="120"
          x2="184"
          y2="120"
          stroke="#2F80ED"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <line
          x1="136"
          y1="136"
          x2="180"
          y2="136"
          stroke="#77C7F2"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="240" cy="136" r="18" fill="#FFB020" stroke={NAVY} strokeWidth="3" />
      </g>
    );
  }

  // Generic lively storybook scene with tropical sun, character & story prop varied by pageNumber
  const ballColors = ['#2F80ED', '#FF7B7B', '#27AE60', '#FFB020'];
  const accent = ballColors[(pageNumber - 1) % ballColors.length];
  return (
    <g>
      {/* Friendly child character */}
      <g transform={`translate(${108 + pageNumber * 18}, 88)`}>
        <path
          d="M12 88 Q18 56 40 56 Q62 56 68 88 Z"
          fill={accent}
          stroke={NAVY}
          strokeWidth="3.2"
        />
        <circle cx="40" cy="34" r="22" fill="#FFD9B8" stroke={NAVY} strokeWidth="3.2" />
        <path
          d="M18 32 Q22 10 40 10 Q58 10 62 32 Q50 23 40 25 Q30 23 18 32 Z"
          fill="#5A3921"
          stroke={NAVY}
          strokeWidth="3"
        />
        <circle cx="33" cy="36" r="2.8" fill={NAVY} />
        <circle cx="47" cy="36" r="2.8" fill={NAVY} />
        <path
          d="M33 44 Q40 50 47 44"
          fill="none"
          stroke={NAVY}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </g>
      {/* Companion ball/star prop */}
      <circle cx="272" cy="144" r="24" fill="#FFD166" stroke={NAVY} strokeWidth="3.2" />
      <path d="M254 134 Q272 150 290 134" fill="none" stroke={NAVY} strokeWidth="3" />
    </g>
  );
}

export function StorySceneSvg({
  storyId,
  topicId,
  pageNumber,
  pageText,
  title,
  className,
}: StorySceneSvgProps) {
  const textLower = `${title ?? ''} ${pageText}`.toLowerCase();
  const isNight =
    textLower.includes('night') || textLower.includes('lamp') || textLower.includes('sleep');
  const skyFill = isNight ? '#2B3E6B' : '#BFE8FF';
  const groundFill = isNight ? '#5C76A8' : '#7FD868';

  return (
    <svg
      className={className}
      viewBox="0 0 400 240"
      role="img"
      aria-label={`Tranh minh hoạ trang ${pageNumber}${title ? ` — ${title}` : ''}`}
    >
      <rect
        x="2"
        y="2"
        width="396"
        height="236"
        rx="22"
        fill={skyFill}
        stroke={NAVY}
        strokeWidth="4"
      />

      {/* Sun or Moon */}
      {isNight ? (
        <path
          d="M326 30 A18 18 0 1 0 348 52 A14 14 0 1 1 326 30 Z"
          fill="#FFE066"
          stroke={NAVY}
          strokeWidth="2.5"
        />
      ) : (
        <circle cx="336" cy="44" r="20" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
      )}

      {/* Soft clouds */}
      {!isNight ? (
        <path
          d="M142 46 Q158 32 178 44 Q194 44 194 58 H130 Q130 46 142 46 Z"
          fill="#FFFFFF"
          stroke={NAVY}
          strokeWidth="2.6"
        />
      ) : null}

      {/* Ground */}
      <path
        d="M4 168 Q190 156 396 168 V220 Q396 236 380 236 H20 Q4 236 4 220 Z"
        fill={groundFill}
      />
      <path d="M4 168 Q190 156 396 168" fill="none" stroke={NAVY} strokeWidth="3" />

      {/* Topic island accent pill */}
      <rect
        x="16"
        y="16"
        width="66"
        height="26"
        rx="13"
        fill="#FFF9EC"
        stroke={NAVY}
        strokeWidth="2.5"
      />
      <text
        x="49"
        y="34"
        textAnchor="middle"
        fontSize="13"
        fontWeight="800"
        fill={NAVY}
        fontFamily="Nunito, sans-serif"
      >
        P.{pageNumber} · {topicId.toUpperCase()}
      </text>

      {renderStoryProp(storyId, pageNumber, textLower)}
    </svg>
  );
}
