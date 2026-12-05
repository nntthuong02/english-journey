const NAVY = '#1F2A44';

export type GameVisualId = 'memory' | 'bingo' | 'bubble' | 'ispy' | 'simon-says';

export interface GameHubIconSvgProps {
  game: GameVisualId;
  className?: string;
}

export function GameHubIconSvg({ game, className }: GameHubIconSvgProps) {
  if (game === 'memory') {
    return (
      <svg className={className} viewBox="0 0 96 96" aria-hidden="true" focusable="false">
        <rect
          x="12"
          y="20"
          width="44"
          height="58"
          rx="12"
          transform="rotate(-8 34 49)"
          fill="#77C7F2"
          stroke={NAVY}
          strokeWidth="3.5"
        />
        <rect
          x="40"
          y="16"
          width="44"
          height="58"
          rx="12"
          transform="rotate(7 62 45)"
          fill="#FFF4CC"
          stroke={NAVY}
          strokeWidth="3.5"
        />
        <path
          d="M62 31 L66 40 L75 41 L68 47 L70 56 L62 51 L54 56 L56 47 L49 41 L58 40 Z"
          fill="#FFB020"
          stroke={NAVY}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (game === 'bingo') {
    return (
      <svg className={className} viewBox="0 0 96 96" aria-hidden="true" focusable="false">
        <rect
          x="14"
          y="14"
          width="68"
          height="68"
          rx="14"
          fill="#FFFFFF"
          stroke={NAVY}
          strokeWidth="3.5"
        />
        <line x1="37" y1="14" x2="37" y2="82" stroke={NAVY} strokeWidth="2.8" />
        <line x1="59" y1="14" x2="59" y2="82" stroke={NAVY} strokeWidth="2.8" />
        <line x1="14" y1="37" x2="82" y2="37" stroke={NAVY} strokeWidth="2.8" />
        <line x1="14" y1="59" x2="82" y2="59" stroke={NAVY} strokeWidth="2.8" />
        <circle cx="25.5" cy="25.5" r="7" fill="#FFB020" stroke={NAVY} strokeWidth="2.4" />
        <circle cx="48" cy="48" r="7.5" fill="#27AE60" stroke={NAVY} strokeWidth="2.4" />
        <circle cx="70.5" cy="70.5" r="7" fill="#FF7B7B" stroke={NAVY} strokeWidth="2.4" />
      </svg>
    );
  }

  if (game === 'bubble') {
    return (
      <svg className={className} viewBox="0 0 96 96" aria-hidden="true" focusable="false">
        <circle cx="34" cy="54" r="22" fill="#9EE6FF" stroke={NAVY} strokeWidth="3.5" />
        <circle cx="64" cy="34" r="18" fill="#FFD166" stroke={NAVY} strokeWidth="3.5" />
        <circle cx="66" cy="68" r="13" fill="#FF9EB5" stroke={NAVY} strokeWidth="3.2" />
        <path d="M24 44 Q28 38 35 38" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M56 26 Q60 22 65 22" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <text
          x="34"
          y="61"
          textAnchor="middle"
          fill={NAVY}
          fontFamily="'Andika', sans-serif"
          fontSize="20"
          fontWeight="700"
        >
          A
        </text>
      </svg>
    );
  }

  if (game === 'ispy') {
    return (
      <svg className={className} viewBox="0 0 96 96" aria-hidden="true" focusable="false">
        <circle cx="42" cy="42" r="24" fill="#DDF5FF" stroke={NAVY} strokeWidth="4" />
        <circle cx="42" cy="42" r="17" fill="#FFFFFF" stroke="#77C7F2" strokeWidth="2.5" />
        <path
          d="M59 59 L79 79"
          stroke="#8D5524"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M59 59 L79 79"
          stroke={NAVY}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="38" cy="40" r="6" fill="#FFB020" stroke={NAVY} strokeWidth="2.4" />
        <path d="M46 47 L53 40" stroke="#27AE60" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 96 96" aria-hidden="true" focusable="false">
      <circle cx="48" cy="54" r="24" fill="#69CC3E" stroke={NAVY} strokeWidth="3.5" />
      <ellipse cx="48" cy="34" rx="26" ry="9" fill="#FFB020" stroke={NAVY} strokeWidth="3.2" />
      <path
        d="M32 33 Q48 16 64 33 Z"
        fill="#FFD166"
        stroke={NAVY}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <circle cx="40" cy="52" r="3.5" fill={NAVY} />
      <circle cx="56" cy="52" r="3.5" fill={NAVY} />
      <path d="M41 62 Q48 68 55 62" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
      <path d="M76 32 Q84 39 76 46" fill="none" stroke="#2F80ED" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function GameCardBackSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <rect x="8" y="8" width="104" height="104" rx="18" fill="#4DA3FF" stroke={NAVY} strokeWidth="4" />
      <rect x="16" y="16" width="88" height="88" rx="12" fill="#2F80ED" stroke="#DDF5FF" strokeWidth="2.5" strokeDasharray="6 5" />
      <path
        d="M60 32 L68 49 L86 52 L73 65 L76 83 L60 74 L44 83 L47 65 L34 52 L52 49 Z"
        fill="#FFD166"
        stroke={NAVY}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type ISpyItemId = 'pen' | 'book' | 'bag' | 'ball' | 'cat' | 'clock';

export interface ISpySceneSvgProps {
  foundIds: string[];
  highlightedId?: string | null;
  onSelectItem?: (id: ISpyItemId) => void;
  className?: string;
}

export function ISpySceneSvg({
  foundIds,
  highlightedId,
  onSelectItem,
  className,
}: ISpySceneSvgProps) {
  const foundSet = new Set(foundIds);
  const ringFor = (id: ISpyItemId, cx: number, cy: number, r: number) => {
    if (foundSet.has(id)) {
      return (
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="rgba(39, 174, 96, 0.22)"
          stroke="#27AE60"
          strokeWidth="4"
          strokeDasharray="6 4"
        />
      );
    }
    if (highlightedId === id) {
      return (
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="rgba(255, 176, 32, 0.25)"
          stroke="#FFB020"
          strokeWidth="4"
        />
      );
    }
    return null;
  };

  return (
    <svg
      className={className}
      viewBox="0 0 600 340"
      role="img"
      aria-label="Cảnh đảo lớp học để tìm đồ vật"
      focusable="false"
    >
      {/* Sky & window & sun */}
      <rect x="0" y="0" width="600" height="340" rx="20" fill="#E8F7FF" stroke={NAVY} strokeWidth="4" />
      <rect x="0" y="216" width="600" height="124" fill="#FFE7B3" />
      <line x1="0" y1="216" x2="600" y2="216" stroke={NAVY} strokeWidth="3.5" />

      {/* Window */}
      <rect x="44" y="34" width="150" height="114" rx="12" fill="#BFE8FF" stroke={NAVY} strokeWidth="3.5" />
      <circle cx="152" cy="68" r="18" fill="#FFD166" stroke={NAVY} strokeWidth="2.8" />
      <path d="M46 124 Q86 100 120 124 T192 124 V146 H46 Z" fill="#69CC3E" stroke={NAVY} strokeWidth="2.5" />
      <line x1="119" y1="34" x2="119" y2="148" stroke={NAVY} strokeWidth="2.8" />
      <line x1="44" y1="91" x2="194" y2="91" stroke={NAVY} strokeWidth="2.8" />

      {/* Bookshelf */}
      <rect x="410" y="54" width="150" height="162" rx="10" fill="#D48B50" stroke={NAVY} strokeWidth="3.5" />
      <rect x="424" y="70" width="122" height="58" rx="4" fill="#FFF3D6" stroke={NAVY} strokeWidth="2.5" />
      <rect x="424" y="142" width="122" height="58" rx="4" fill="#FFF3D6" stroke={NAVY} strokeWidth="2.5" />

      {/* Desk */}
      <rect x="190" y="190" width="210" height="22" rx="8" fill="#C97E42" stroke={NAVY} strokeWidth="3.5" />
      <rect x="210" y="212" width="18" height="86" rx="4" fill="#A6602A" stroke={NAVY} strokeWidth="3" />
      <rect x="362" y="212" width="18" height="86" rx="4" fill="#A6602A" stroke={NAVY} strokeWidth="3" />

      {/* Item 1: clock */}
      <g
        style={{ cursor: 'pointer' }}
        onClick={() => onSelectItem?.('clock')}
        data-testid="ispy-object-clock"
      >
        <circle cx="300" cy="76" r="34" fill="#FFFFFF" stroke={NAVY} strokeWidth="3.5" />
        <circle cx="300" cy="76" r="25" fill="#FFF7DE" stroke="#77C7F2" strokeWidth="2.4" />
        <path d="M300 58 V76 L312 83" fill="none" stroke="#E8505B" strokeWidth="3.5" strokeLinecap="round" />
        {ringFor('clock', 300, 76, 40)}
      </g>

      {/* Item 2: book */}
      <g
        style={{ cursor: 'pointer' }}
        onClick={() => onSelectItem?.('book')}
        data-testid="ispy-object-book"
      >
        <rect x="220" y="156" width="62" height="34" rx="6" fill="#2F80ED" stroke={NAVY} strokeWidth="3.2" />
        <rect x="228" y="162" width="46" height="8" rx="3" fill="#FFF9EC" />
        {ringFor('book', 251, 173, 38)}
      </g>

      {/* Item 3: pen */}
      <g
        style={{ cursor: 'pointer' }}
        onClick={() => onSelectItem?.('pen')}
        data-testid="ispy-object-pen"
      >
        <rect x="304" y="172" width="66" height="14" rx="6" fill="#FFB020" stroke={NAVY} strokeWidth="3" />
        <polygon points="370,172 384,179 370,186" fill="#FFE7B3" stroke={NAVY} strokeWidth="2.8" />
        <circle cx="382" cy="179" r="2.2" fill={NAVY} />
        {ringFor('pen', 344, 178, 36)}
      </g>

      {/* Item 4: bag */}
      <g
        style={{ cursor: 'pointer' }}
        onClick={() => onSelectItem?.('bag')}
        data-testid="ispy-object-bag"
      >
        <rect x="76" y="218" width="74" height="82" rx="16" fill="#FF6B7D" stroke={NAVY} strokeWidth="3.5" />
        <path d="M98 218 Q113 196 128 218" fill="none" stroke={NAVY} strokeWidth="4" />
        <rect x="92" y="254" width="42" height="28" rx="8" fill="#FFD166" stroke={NAVY} strokeWidth="2.8" />
        {ringFor('bag', 113, 256, 48)}
      </g>

      {/* Item 5: ball */}
      <g
        style={{ cursor: 'pointer' }}
        onClick={() => onSelectItem?.('ball')}
        data-testid="ispy-object-ball"
      >
        <circle cx="486" cy="272" r="32" fill="#FFFFFF" stroke={NAVY} strokeWidth="3.5" />
        <path d="M460 256 Q486 272 512 256" fill="none" stroke="#2F80ED" strokeWidth="4" />
        <path d="M462 290 Q486 272 510 290" fill="none" stroke="#E8505B" strokeWidth="4" />
        <circle cx="486" cy="272" r="9" fill="#FFB020" stroke={NAVY} strokeWidth="2.5" />
        {ringFor('ball', 486, 272, 40)}
      </g>

      {/* Item 6: cat */}
      <g
        style={{ cursor: 'pointer' }}
        onClick={() => onSelectItem?.('cat')}
        data-testid="ispy-object-cat"
      >
        <path
          d="M446 128 L452 104 L466 116 L484 116 L498 104 L504 128 Z"
          fill="#FFB45C"
          stroke={NAVY}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <ellipse cx="475" cy="176" rx="28" ry="22" fill="#FFB45C" stroke={NAVY} strokeWidth="3" />
        <circle cx="475" cy="134" r="22" fill="#FFB45C" stroke={NAVY} strokeWidth="3" />
        <circle cx="467" cy="132" r="3" fill={NAVY} />
        <circle cx="483" cy="132" r="3" fill={NAVY} />
        <path d="M472 140 Q475 144 478 140" fill="none" stroke={NAVY} strokeWidth="2.4" strokeLinecap="round" />
        {ringFor('cat', 475, 152, 46)}
      </g>
    </svg>
  );
}

export type SimonActionVisual = 'touch_head' | 'clap' | 'stand_up' | 'raise_hand';

export function SimonActionSvg({
  action,
  className,
}: {
  action: SimonActionVisual;
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 180 150" aria-hidden="true" focusable="false">
      <rect x="6" y="6" width="168" height="138" rx="22" fill="#EBF8FF" stroke={NAVY} strokeWidth="3.5" />
      <circle cx="90" cy="48" r="20" fill="#FFD166" stroke={NAVY} strokeWidth="3.2" />
      <circle cx="83" cy="46" r="2.8" fill={NAVY} />
      <circle cx="97" cy="46" r="2.8" fill={NAVY} />
      <path d="M84 55 Q90 61 96 55" fill="none" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
      <rect x="70" y="70" width="40" height="44" rx="12" fill="#2F80ED" stroke={NAVY} strokeWidth="3.2" />

      {action === 'touch_head' ? (
        <>
          <path d="M70 80 Q50 56 72 34" fill="none" stroke="#FFD166" strokeWidth="10" strokeLinecap="round" />
          <path d="M70 80 Q50 56 72 34" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
          <path d="M110 80 Q130 56 108 34" fill="none" stroke="#FFD166" strokeWidth="10" strokeLinecap="round" />
          <path d="M110 80 Q130 56 108 34" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
        </>
      ) : null}

      {action === 'clap' ? (
        <>
          <path d="M70 82 Q52 96 86 92" fill="none" stroke="#FFD166" strokeWidth="10" strokeLinecap="round" />
          <path d="M110 82 Q128 96 94 92" fill="none" stroke="#FFD166" strokeWidth="10" strokeLinecap="round" />
          <path d="M70 82 Q52 96 86 92" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
          <path d="M110 82 Q128 96 94 92" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
          <path d="M82 78 L76 70 M98 78 L104 70" stroke="#E8505B" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : null}

      {action === 'raise_hand' ? (
        <>
          <path d="M110 78 Q128 48 122 24" fill="none" stroke="#FFD166" strokeWidth="10" strokeLinecap="round" />
          <path d="M110 78 Q128 48 122 24" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
          <path d="M70 82 L54 102" fill="none" stroke="#FFD166" strokeWidth="10" strokeLinecap="round" />
          <path d="M70 82 L54 102" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
        </>
      ) : null}

      {action === 'stand_up' ? (
        <>
          <path d="M78 114 V134 M102 114 V134" stroke={NAVY} strokeWidth="6" strokeLinecap="round" />
          <path d="M140 88 V36 M132 46 L140 36 L148 46" fill="none" stroke="#27AE60" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}
    </svg>
  );
}
