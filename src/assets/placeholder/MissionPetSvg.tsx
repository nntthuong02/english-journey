const NAVY = '#1F2A44';

export type MissionVisualId = 'morning' | 'point' | 'count' | 'thank';

export function MissionIconSvg({
  kind,
  className,
}: {
  kind: MissionVisualId;
  className?: string;
}) {
  if (kind === 'morning') {
    return (
      <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <circle cx="32" cy="34" r="14" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
        <path
          d="M32 10 V16 M15 17 L19 21 M49 17 L45 21 M10 34 H16 M48 34 H54"
          stroke="#FFB020"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path d="M8 46 Q32 38 56 46" fill="none" stroke="#2F80ED" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'point') {
    return (
      <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <rect x="12" y="14" width="34" height="36" rx="8" fill="#77C7F2" stroke={NAVY} strokeWidth="3" />
        <circle cx="29" cy="30" r="9" fill="#FFF9EC" stroke={NAVY} strokeWidth="2.8" />
        <path
          d="M36 46 L52 30 L56 34 L42 52 Z"
          fill="#FFD166"
          stroke={NAVY}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === 'count') {
    return (
      <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <circle cx="20" cy="22" r="8" fill="#FF8F74" stroke={NAVY} strokeWidth="2.8" />
        <circle cx="44" cy="22" r="8" fill="#FFD166" stroke={NAVY} strokeWidth="2.8" />
        <circle cx="20" cy="44" r="8" fill="#69CC3E" stroke={NAVY} strokeWidth="2.8" />
        <circle cx="44" cy="44" r="8" fill="#4DA3FF" stroke={NAVY} strokeWidth="2.8" />
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path
        d="M32 52 C32 52 12 39 12 24 C12 17 18 12 24 12 C28 12 30 14 32 17 C34 14 36 12 40 12 C46 12 52 17 52 24 C52 39 32 52 32 52 Z"
        fill="#FF6B7D"
        stroke={NAVY}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="23" r="3" fill="#FFF9EC" />
    </svg>
  );
}

export type PetStage = 1 | 2 | 3;
export type PetMood = 'happy' | 'feeding' | 'proud';

export interface PetStageSvgProps {
  stage: PetStage;
  mood?: PetMood;
  className?: string;
}

export function PetStageSvg({ stage, mood = 'happy', className }: PetStageSvgProps) {
  const stageTitle =
    stage === 1
      ? 'Bé rùa mới nở cấp 1'
      : stage === 2
        ? 'Bé rùa thám hiểm cấp 2'
        : 'Rùa thuyền trưởng cấp 3';

  return (
    <svg
      className={className}
      viewBox="0 0 360 280"
      role="img"
      aria-label={stageTitle}
      focusable="false"
    >
      <defs>
        <clipPath id="pet-habitat-clip">
          <rect x="6" y="6" width="348" height="268" rx="28" />
        </clipPath>
      </defs>

      {/* Tropical island habitat */}
      <g clipPath="url(#pet-habitat-clip)">
        <rect x="6" y="6" width="348" height="268" fill="#C9EEFF" />
        <circle cx="298" cy="56" r="24" fill="#FFD166" stroke={NAVY} strokeWidth="3.2" />
        <path
          d="M50 56 Q68 40 90 52 Q108 42 122 58 Q96 68 58 64 Z"
          fill="#FFFFFF"
          stroke={NAVY}
          strokeWidth="2.5"
        />

        {/* Sea & sandy beach */}
        <path d="M6 184 Q96 172 180 184 T354 184 V212 H6 Z" fill="#2F80ED" />
        <path
          d="M6 202 Q180 164 354 206 V274 H6 Z"
          fill="#FFE29A"
          stroke={NAVY}
          strokeWidth="3.2"
        />
      </g>
      <rect
        x="6"
        y="6"
        width="348"
        height="268"
        rx="28"
        fill="none"
        stroke={NAVY}
        strokeWidth="4"
      />

      {/* Little palm behind pet */}
      <path d="M56 196 Q50 144 64 106" fill="none" stroke="#8D5524" strokeWidth="10" strokeLinecap="round" />
      <path d="M56 196 Q50 144 64 106" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
      <path d="M64 106 Q36 92 22 110 Q42 118 64 108 Z" fill="#27AE60" stroke={NAVY} strokeWidth="2.8" />
      <path d="M64 106 Q92 90 108 106 Q86 116 64 108 Z" fill="#27AE60" stroke={NAVY} strokeWidth="2.8" />
      <path d="M64 106 Q62 78 82 82 Q76 96 64 106 Z" fill="#4CD084" stroke={NAVY} strokeWidth="2.8" />

      {/* Pet shadow */}
      <ellipse cx="186" cy="236" rx={stage === 1 ? 52 : stage === 2 ? 64 : 74} ry="12" fill="rgba(31,42,68,0.16)" />

      {/* Stage 3 cape */}
      {stage === 3 ? (
        <path
          d="M142 146 Q106 184 114 226 L186 218 L244 226 Q254 184 222 146 Z"
          fill="#E8505B"
          stroke={NAVY}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      ) : null}

      {/* Turtle legs & flippers */}
      <ellipse cx="144" cy="222" rx="18" ry="12" fill="#4CD084" stroke={NAVY} strokeWidth="3.2" />
      <ellipse cx="228" cy="222" rx="18" ry="12" fill="#4CD084" stroke={NAVY} strokeWidth="3.2" />

      {/* Shell */}
      <ellipse
        cx="186"
        cy={stage === 1 ? 186 : 178}
        rx={stage === 1 ? 48 : stage === 2 ? 58 : 64}
        ry={stage === 1 ? 40 : stage === 2 ? 48 : 52}
        fill={stage === 3 ? '#27AE60' : '#43B86A'}
        stroke={NAVY}
        strokeWidth="4"
      />
      {/* Belly plate */}
      <ellipse
        cx="186"
        cy={stage === 1 ? 196 : 190}
        rx={stage === 1 ? 30 : 38}
        ry={stage === 1 ? 24 : 30}
        fill="#FFF3C4"
        stroke={NAVY}
        strokeWidth="3"
      />

      {/* Stage 1 cracked egg shell collar */}
      {stage === 1 ? (
        <path
          d="M138 198 L152 184 L168 198 L186 182 L204 198 L220 184 L234 198 Q232 232 186 234 Q140 232 138 198 Z"
          fill="#FFFFFF"
          stroke={NAVY}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      ) : null}

      {/* Stage 2 explorer scarf & satchel */}
      {stage === 2 ? (
        <>
          <path
            d="M148 152 Q186 168 224 152 L214 172 Q186 184 158 172 Z"
            fill="#2F80ED"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect x="218" y="176" width="26" height="24" rx="6" fill="#FFB020" stroke={NAVY} strokeWidth="3" />
        </>
      ) : null}

      {/* Head */}
      <circle
        cx="186"
        cy={stage === 1 ? 132 : 118}
        r={stage === 1 ? 36 : stage === 2 ? 40 : 42}
        fill="#69CC3E"
        stroke={NAVY}
        strokeWidth="4"
      />
      {/* Cheeks */}
      <circle cx="160" cy={stage === 1 ? 140 : 126} r="6" fill="#FF8F9E" />
      <circle cx="212" cy={stage === 1 ? 140 : 126} r="6" fill="#FF8F9E" />
      {/* Eyes */}
      <circle cx="171" cy={stage === 1 ? 126 : 112} r="6.5" fill={NAVY} />
      <circle cx="201" cy={stage === 1 ? 126 : 112} r="6.5" fill={NAVY} />
      <circle cx="169" cy={stage === 1 ? 123.5 : 109.5} r="2.2" fill="#FFFFFF" />
      <circle cx="199" cy={stage === 1 ? 123.5 : 109.5} r="2.2" fill="#FFFFFF" />
      {/* Smile */}
      <path
        d={
          mood === 'feeding'
            ? 'M176 138 Q186 150 196 138 Z'
            : `M176 ${stage === 1 ? 142 : 128} Q186 ${stage === 1 ? 150 : 138} 196 ${stage === 1 ? 142 : 128}`
        }
        fill={mood === 'feeding' ? '#FF6B7D' : 'none'}
        stroke={NAVY}
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Head accessories by stage */}
      {stage === 1 ? (
        <path
          d="M186 96 Q172 78 188 74 Q198 84 186 96 Z"
          fill="#27AE60"
          stroke={NAVY}
          strokeWidth="3"
        />
      ) : null}

      {stage === 2 ? (
        <>
          <ellipse cx="186" cy="84" rx="46" ry="11" fill="#FFB020" stroke={NAVY} strokeWidth="3.2" />
          <path
            d="M158 82 Q186 52 214 82 Z"
            fill="#FFD166"
            stroke={NAVY}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
        </>
      ) : null}

      {stage === 3 ? (
        <>
          <path
            d="M156 82 L164 54 L178 70 L186 48 L194 70 L208 54 L216 82 Z"
            fill="#FFB020"
            stroke={NAVY}
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          <circle cx="186" cy="70" r="5" fill="#FF6B7D" stroke={NAVY} strokeWidth="2.2" />
          {/* Star wand */}
          <line x1="248" y1="196" x2="276" y2="128" stroke="#8D5524" strokeWidth="6" strokeLinecap="round" />
          <path
            d="M276 106 L282 119 L296 121 L286 131 L288 145 L276 138 L264 145 L266 131 L256 121 L270 119 Z"
            fill="#FFD166"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </>
      ) : null}

      {/* Feeding hearts & stars */}
      {mood === 'feeding' ? (
        <>
          <path
            d="M116 112 C116 112 102 102 102 92 C102 86 107 82 112 82 C115 82 116 84 116 86 C116 84 118 82 121 82 C126 82 131 86 131 92 C131 102 116 112 116 112 Z"
            fill="#FF6B7D"
            stroke={NAVY}
            strokeWidth="2.6"
          />
          <path
            d="M262 84 L267 93 L277 94 L270 101 L272 111 L262 106 L252 111 L254 101 L247 94 L257 93 Z"
            fill="#FFB020"
            stroke={NAVY}
            strokeWidth="2.6"
          />
          <path
            d="M286 154 C286 154 274 146 274 138 C274 133 278 130 282 130 C284 130 286 131 286 133 C286 131 288 130 290 130 C294 130 298 133 298 138 C298 146 286 154 286 154 Z"
            fill="#FF6B7D"
            stroke={NAVY}
            strokeWidth="2.4"
          />
        </>
      ) : null}
    </svg>
  );
}

export function PetCareIconSvg({
  kind,
  className,
}: {
  kind: 'fruit' | 'water' | 'play';
  className?: string;
}) {
  if (kind === 'fruit') {
    return (
      <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <path
          d="M24 14 C16 12 10 18 11 28 C12 37 18 42 24 41 C30 42 36 37 37 28 C38 18 32 12 24 14 Z"
          fill="#FF6B7D"
          stroke={NAVY}
          strokeWidth="2.8"
        />
        <path d="M24 14 Q26 7 32 8 Q30 14 24 14 Z" fill="#27AE60" stroke={NAVY} strokeWidth="2.2" />
      </svg>
    );
  }
  if (kind === 'water') {
    return (
      <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <path
          d="M24 8 C24 8 36 22 36 30 C36 37 30.6 42 24 42 C17.4 42 12 37 12 30 C12 22 24 8 24 8 Z"
          fill="#4DA3FF"
          stroke={NAVY}
          strokeWidth="2.8"
        />
        <path d="M19 29 Q20 35 25 36" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="15" fill="#FFD166" stroke={NAVY} strokeWidth="2.8" />
      <path d="M12 18 Q24 24 36 18" fill="none" stroke="#2F80ED" strokeWidth="3" />
      <path d="M12 30 Q24 24 36 30" fill="none" stroke="#E8505B" strokeWidth="3" />
    </svg>
  );
}
