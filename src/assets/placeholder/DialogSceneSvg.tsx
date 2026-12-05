import type { ReactNode } from 'react';

const NAVY = '#1F2A44';

export interface CharacterAvatarSvgProps {
  characterId: string;
  name?: string;
  speaking?: boolean;
  className?: string;
}

export function CharacterAvatarSvg({
  characterId,
  name,
  speaking = false,
  className,
}: CharacterAvatarSvgProps) {
  const isLily = characterId.toLowerCase().includes('lily') || characterId.toLowerCase() === 'girl';
  const bg = isLily ? '#FFE7EE' : '#E3F2FF';
  const ring = speaking ? '#FFB020' : NAVY;

  return (
    <svg
      className={className}
      viewBox="0 0 96 96"
      role="img"
      aria-label={name ?? (isLily ? 'Lily' : 'Ben')}
    >
      <circle cx="48" cy="48" r="44" fill={bg} stroke={ring} strokeWidth={speaking ? 5 : 3.5} />
      {isLily ? (
        <g>
          {/* Twin pigtails */}
          <circle cx="23" cy="36" r="10" fill="#6D412A" stroke={NAVY} strokeWidth="3" />
          <circle cx="73" cy="36" r="10" fill="#6D412A" stroke={NAVY} strokeWidth="3" />
          <circle cx="28" cy="32" r="4" fill="#FF6B8B" stroke={NAVY} strokeWidth="2" />
          <circle cx="68" cy="32" r="4" fill="#FF6B8B" stroke={NAVY} strokeWidth="2" />
          {/* Shirt */}
          <path
            d="M24 84 Q28 62 48 62 Q68 62 72 84 Z"
            fill="#FF7B9C"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Head & bangs */}
          <circle cx="48" cy="43" r="20" fill="#FFD9B8" stroke={NAVY} strokeWidth="3" />
          <path
            d="M28 40 Q32 21 48 21 Q64 21 68 40 Q58 32 48 34 Q38 32 28 40 Z"
            fill="#6D412A"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="41" cy="45" r="2.6" fill={NAVY} />
          <circle cx="55" cy="45" r="2.6" fill={NAVY} />
          <circle cx="35" cy="50" r="3" fill="#FF9EB5" opacity="0.7" />
          <circle cx="61" cy="50" r="3" fill="#FF9EB5" opacity="0.7" />
          <path
            d={speaking ? 'M43 53 Q48 60 53 53 Z' : 'M42 53 Q48 58 54 53'}
            fill={speaking ? '#EB5757' : 'none'}
            stroke={NAVY}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <g>
          {/* Shirt */}
          <path
            d="M24 84 Q28 62 48 62 Q68 62 72 84 Z"
            fill="#2F80ED"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Neck */}
          <rect x="43" y="57" width="10" height="8" rx="3" fill="#FFD9B8" />
          {/* Head & hair */}
          <circle cx="48" cy="43" r="20" fill="#FFD9B8" stroke={NAVY} strokeWidth="3" />
          <path
            d="M28 41 Q29 20 49 20 Q67 20 68 41 Q60 33 52 34 Q43 29 28 41 Z"
            fill="#4A2E1B"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="41" cy="45" r="2.6" fill={NAVY} />
          <circle cx="55" cy="45" r="2.6" fill={NAVY} />
          <circle cx="35" cy="50" r="3" fill="#FF9E7D" opacity="0.65" />
          <circle cx="61" cy="50" r="3" fill="#FF9E7D" opacity="0.65" />
          <path
            d={speaking ? 'M43 53 Q48 60 53 53 Z' : 'M42 53 Q48 58 54 53'}
            fill={speaking ? '#EB5757' : 'none'}
            stroke={NAVY}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}

export interface DialogSceneSvgProps {
  dialogId: string;
  topicId: string;
  title: string;
  activeSpeaker?: string | null;
  className?: string;
}

function renderTopicBackdrop(
  topicId: string,
  dialogId: string,
): {
  sky: string;
  ground: string;
  props: ReactNode;
} {
  const lower = `${topicId}_${dialogId}`.toLowerCase();

  if (
    lower.includes('park') ||
    lower.includes('playground') ||
    lower.includes('picnic') ||
    lower.includes('pond') ||
    lower.includes('garden')
  ) {
    return {
      sky: '#BFE8FF',
      ground: '#7ED957',
      props: (
        <g>
          <circle cx="60" cy="42" r="18" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
          <path
            d="M290 48 Q310 34 330 48 Q345 48 345 60 H276 Q276 48 290 48 Z"
            fill="#FFFFFF"
            stroke={NAVY}
            strokeWidth="2.5"
          />
          {/* Park tree */}
          <rect
            x="188"
            y="96"
            width="24"
            height="54"
            rx="6"
            fill="#A86434"
            stroke={NAVY}
            strokeWidth="3"
          />
          <circle cx="200" cy="76" r="34" fill="#27AE60" stroke={NAVY} strokeWidth="3" />
          <circle cx="176" cy="84" r="20" fill="#47C479" stroke={NAVY} strokeWidth="2.5" />
          <circle cx="224" cy="84" r="20" fill="#47C479" stroke={NAVY} strokeWidth="2.5" />
          {/* Pond or picnic blanket */}
          {lower.includes('pond') ? (
            <ellipse
              cx="200"
              cy="176"
              rx="66"
              ry="18"
              fill="#4DA3FF"
              stroke={NAVY}
              strokeWidth="3"
            />
          ) : (
            <rect
              x="155"
              y="156"
              width="90"
              height="24"
              rx="8"
              fill="#FFB020"
              stroke={NAVY}
              strokeWidth="3"
            />
          )}
        </g>
      ),
    };
  }

  if (
    lower.includes('zoo') ||
    lower.includes('vet') ||
    lower.includes('cat') ||
    lower.includes('puppy')
  ) {
    return {
      sky: '#DDF4FF',
      ground: '#9EE078',
      props: (
        <g>
          <circle cx="335" cy="42" r="16" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
          {/* Friendly sun/arch + paw sign */}
          <rect
            x="160"
            y="64"
            width="80"
            height="58"
            rx="14"
            fill="#FFF9EC"
            stroke={NAVY}
            strokeWidth="3"
          />
          <circle cx="200" cy="96" r="12" fill="#FF9E7D" stroke={NAVY} strokeWidth="2.8" />
          <circle cx="184" cy="82" r="5" fill="#FF9E7D" stroke={NAVY} strokeWidth="2.4" />
          <circle cx="200" cy="77" r="5" fill="#FF9E7D" stroke={NAVY} strokeWidth="2.4" />
          <circle cx="216" cy="82" r="5" fill="#FF9E7D" stroke={NAVY} strokeWidth="2.4" />
        </g>
      ),
    };
  }

  if (lower.includes('swim') || lower.includes('rain') || lower.includes('weather')) {
    return {
      sky: '#C7EAFF',
      ground: '#4DA3FF',
      props: (
        <g>
          <path
            d="M55 44 Q72 28 94 42 Q112 42 112 56 H42 Q42 44 55 44 Z"
            fill="#FFFFFF"
            stroke={NAVY}
            strokeWidth="2.8"
          />
          <path
            d="M295 44 Q312 28 334 42 Q352 42 352 56 H282 Q282 44 295 44 Z"
            fill="#FFFFFF"
            stroke={NAVY}
            strokeWidth="2.8"
          />
          <circle cx="200" cy="146" r="24" fill="#FF7B7B" stroke={NAVY} strokeWidth="3" />
          <circle cx="200" cy="146" r="10" fill="#FFF9EC" stroke={NAVY} strokeWidth="3" />
        </g>
      ),
    };
  }

  if (lower.includes('bus')) {
    return {
      sky: '#CDEEFF',
      ground: '#D5DCE8',
      props: (
        <g>
          <rect
            x="140"
            y="74"
            width="120"
            height="68"
            rx="14"
            fill="#FF6B6B"
            stroke={NAVY}
            strokeWidth="3"
          />
          <rect
            x="154"
            y="88"
            width="36"
            height="24"
            rx="5"
            fill="#DDF4FF"
            stroke={NAVY}
            strokeWidth="2.5"
          />
          <rect
            x="202"
            y="88"
            width="44"
            height="24"
            rx="5"
            fill="#DDF4FF"
            stroke={NAVY}
            strokeWidth="2.5"
          />
          <circle cx="166" cy="144" r="12" fill={NAVY} />
          <circle cx="234" cy="144" r="12" fill={NAVY} />
        </g>
      ),
    };
  }

  // Default warm classroom / school / home setting
  return {
    sky: '#FFF3D6',
    ground: '#F3D299',
    props: (
      <g>
        {/* Classroom board / window */}
        <rect
          x="128"
          y="34"
          width="144"
          height="82"
          rx="12"
          fill="#2B8A67"
          stroke="#A86434"
          strokeWidth="5"
        />
        <path
          d="M152 62 Q168 48 184 62 T216 62 T248 62"
          fill="none"
          stroke="#FFF9EC"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="166" cy="86" r="10" fill="#FFD166" stroke="#FFF9EC" strokeWidth="2.5" />
        <polygon points="212,76 226,98 198,98" fill="#77C7F2" stroke="#FFF9EC" strokeWidth="2.5" />
        {/* Desk */}
        <rect
          x="150"
          y="132"
          width="100"
          height="22"
          rx="6"
          fill="#E39D5C"
          stroke={NAVY}
          strokeWidth="3"
        />
        <rect
          x="164"
          y="154"
          width="10"
          height="24"
          fill="#A86434"
          stroke={NAVY}
          strokeWidth="2.5"
        />
        <rect
          x="226"
          y="154"
          width="10"
          height="24"
          fill="#A86434"
          stroke={NAVY}
          strokeWidth="2.5"
        />
        {/* Pencil & book on desk */}
        <rect
          x="172"
          y="118"
          width="28"
          height="14"
          rx="3"
          fill="#2F80ED"
          stroke={NAVY}
          strokeWidth="2.5"
        />
        <rect
          x="208"
          y="122"
          width="28"
          height="8"
          rx="3"
          fill="#FFD166"
          stroke={NAVY}
          strokeWidth="2.5"
        />
      </g>
    ),
  };
}

export function DialogSceneSvg({
  dialogId,
  topicId,
  title,
  activeSpeaker,
  className,
}: DialogSceneSvgProps) {
  const { sky, ground, props } = renderTopicBackdrop(topicId, dialogId);
  const benSpeaking = activeSpeaker === 'ben';
  const lilySpeaking = activeSpeaker === 'lily';

  return (
    <svg
      className={className}
      viewBox="0 0 400 220"
      role="img"
      aria-label={`Minh hoạ hội thoại ${title}`}
    >
      <rect x="2" y="2" width="396" height="216" rx="22" fill={sky} stroke={NAVY} strokeWidth="4" />
      <path d="M4 152 H396 V200 Q396 216 380 216 H20 Q4 216 4 200 Z" fill={ground} />
      <line x1="4" y1="152" x2="396" y2="152" stroke={NAVY} strokeWidth="3" />

      {props}

      {/* Ben on the left */}
      <g transform="translate(22, 92)">
        {benSpeaking ? (
          <ellipse cx="48" cy="112" rx="38" ry="8" fill="#FFB020" opacity="0.45" />
        ) : null}
        <svg width="96" height="96" viewBox="0 0 96 96">
          <circle
            cx="48"
            cy="48"
            r="42"
            fill="#E3F2FF"
            stroke={benSpeaking ? '#FFB020' : NAVY}
            strokeWidth={benSpeaking ? 5 : 3.5}
          />
          <path
            d="M24 84 Q28 62 48 62 Q68 62 72 84 Z"
            fill="#2F80ED"
            stroke={NAVY}
            strokeWidth="3"
          />
          <circle cx="48" cy="43" r="19" fill="#FFD9B8" stroke={NAVY} strokeWidth="3" />
          <path
            d="M29 41 Q30 21 49 21 Q66 21 67 41 Q59 33 51 34 Q42 29 29 41 Z"
            fill="#4A2E1B"
            stroke={NAVY}
            strokeWidth="3"
          />
          <circle cx="41" cy="45" r="2.5" fill={NAVY} />
          <circle cx="55" cy="45" r="2.5" fill={NAVY} />
          <path
            d={benSpeaking ? 'M43 53 Q48 60 53 53 Z' : 'M42 53 Q48 58 54 53'}
            fill={benSpeaking ? '#EB5757' : 'none'}
            stroke={NAVY}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
        <rect
          x="20"
          y="96"
          width="56"
          height="22"
          rx="11"
          fill="#FFFFFF"
          stroke={NAVY}
          strokeWidth="2.5"
        />
        <text
          x="48"
          y="111"
          textAnchor="middle"
          fontSize="13"
          fontWeight="800"
          fill={NAVY}
          fontFamily="Nunito, sans-serif"
        >
          Ben
        </text>
      </g>

      {/* Lily on the right */}
      <g transform="translate(282, 92)">
        {lilySpeaking ? (
          <ellipse cx="48" cy="112" rx="38" ry="8" fill="#FFB020" opacity="0.45" />
        ) : null}
        <svg width="96" height="96" viewBox="0 0 96 96">
          <circle
            cx="48"
            cy="48"
            r="42"
            fill="#FFE7EE"
            stroke={lilySpeaking ? '#FFB020' : NAVY}
            strokeWidth={lilySpeaking ? 5 : 3.5}
          />
          <circle cx="24" cy="36" r="9" fill="#6D412A" stroke={NAVY} strokeWidth="3" />
          <circle cx="72" cy="36" r="9" fill="#6D412A" stroke={NAVY} strokeWidth="3" />
          <path
            d="M24 84 Q28 62 48 62 Q68 62 72 84 Z"
            fill="#FF7B9C"
            stroke={NAVY}
            strokeWidth="3"
          />
          <circle cx="48" cy="43" r="19" fill="#FFD9B8" stroke={NAVY} strokeWidth="3" />
          <path
            d="M29 40 Q33 21 48 21 Q63 21 67 40 Q57 32 48 34 Q39 32 29 40 Z"
            fill="#6D412A"
            stroke={NAVY}
            strokeWidth="3"
          />
          <circle cx="41" cy="45" r="2.5" fill={NAVY} />
          <circle cx="55" cy="45" r="2.5" fill={NAVY} />
          <path
            d={lilySpeaking ? 'M43 53 Q48 60 53 53 Z' : 'M42 53 Q48 58 54 53'}
            fill={lilySpeaking ? '#EB5757' : 'none'}
            stroke={NAVY}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
        <rect
          x="20"
          y="96"
          width="56"
          height="22"
          rx="11"
          fill="#FFFFFF"
          stroke={NAVY}
          strokeWidth="2.5"
        />
        <text
          x="48"
          y="111"
          textAnchor="middle"
          fontSize="13"
          fontWeight="800"
          fill={NAVY}
          fontFamily="Nunito, sans-serif"
        >
          Lily
        </text>
      </g>
    </svg>
  );
}
