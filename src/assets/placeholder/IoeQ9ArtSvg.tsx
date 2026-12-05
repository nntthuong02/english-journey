const NAVY = '#1F2A44';

export interface IoeQ9ArtSvgProps {
  wordSlug: string;
  captionVi?: string;
  className?: string;
}

type CategoryKind =
  | 'mammal'
  | 'bird'
  | 'sea'
  | 'bug'
  | 'produce'
  | 'kitchen'
  | 'nature'
  | 'object';

const WORD_CATEGORY: Readonly<Record<string, CategoryKind>> = {
  cow: 'mammal',
  rabbit: 'mammal',
  camel: 'mammal',
  rhino: 'mammal',
  cheetah: 'mammal',
  bat: 'bird',
  peacock: 'bird',
  octopus: 'sea',
  crab: 'sea',
  seahorse: 'sea',
  jellyfish: 'sea',
  starfish: 'sea',
  seal: 'sea',
  ant: 'bug',
  ladybug: 'bug',
  spider: 'bug',
  grasshopper: 'bug',
  dragonfly: 'bug',
  caterpillar: 'bug',
  snail: 'bug',
  onion: 'produce',
  cabbage: 'produce',
  peas: 'produce',
  broccoli: 'produce',
  cucumber: 'produce',
  pumpkin: 'produce',
  mushroom: 'produce',
  beet: 'produce',
  plum: 'produce',
  avocado: 'produce',
  spoon: 'kitchen',
  fork: 'kitchen',
  bowl: 'kitchen',
  cup: 'kitchen',
  plate: 'kitchen',
  towel: 'kitchen',
  pot: 'kitchen',
  pan: 'kitchen',
  oven: 'kitchen',
  lid: 'kitchen',
  river: 'nature',
  mountain: 'nature',
  sky: 'nature',
  tree: 'nature',
  lake: 'nature',
  waterfall: 'nature',
  hill: 'nature',
  island: 'nature',
  forest: 'nature',
  desert: 'nature',
  rock: 'nature',
  road: 'nature',
};

function renderIllustration(slug: string) {
  switch (slug) {
    case 'cow':
      return (
        <>
          <path d="M26 24 C20 18 14 20 16 28" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
          <path d="M74 24 C80 18 86 20 84 28" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
          <ellipse cx="22" cy="34" rx="10" ry="6" fill="#FFFFFF" stroke={NAVY} strokeWidth="3" />
          <ellipse cx="78" cy="34" rx="10" ry="6" fill="#FFFFFF" stroke={NAVY} strokeWidth="3" />
          <rect x="26" y="22" width="48" height="44" rx="20" fill="#FFFFFF" stroke={NAVY} strokeWidth="3.5" />
          <circle cx="38" cy="32" r="7" fill={NAVY} opacity="0.85" />
          <circle cx="64" cy="34" r="5" fill={NAVY} opacity="0.85" />
          <circle cx="38" cy="42" r="3" fill={NAVY} />
          <circle cx="62" cy="42" r="3" fill={NAVY} />
          <ellipse cx="50" cy="56" rx="19" ry="12" fill="#FFB3C6" stroke={NAVY} strokeWidth="3" />
          <circle cx="43" cy="55" r="2.5" fill={NAVY} />
          <circle cx="57" cy="55" r="2.5" fill={NAVY} />
        </>
      );
    case 'rabbit':
      return (
        <>
          <ellipse cx="38" cy="24" rx="8" ry="18" fill="#FFFFFF" stroke={NAVY} strokeWidth="3" />
          <ellipse cx="62" cy="24" rx="8" ry="18" fill="#FFFFFF" stroke={NAVY} strokeWidth="3" />
          <ellipse cx="38" cy="24" rx="4" ry="11" fill="#FFB3C6" />
          <ellipse cx="62" cy="24" rx="4" ry="11" fill="#FFB3C6" />
          <circle cx="50" cy="52" r="20" fill="#FFFFFF" stroke={NAVY} strokeWidth="3.5" />
          <circle cx="42" cy="48" r="3" fill={NAVY} />
          <circle cx="58" cy="48" r="3" fill={NAVY} />
          <polygon points="47,54 53,54 50,58" fill="#FF7AA2" />
          <path d="M44 61 Q50 66 56 61" fill="none" stroke={NAVY} strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case 'octopus':
      return (
        <>
          <circle cx="50" cy="36" r="20" fill="#FF8FA3" stroke={NAVY} strokeWidth="3.5" />
          {[22, 34, 46, 54, 66, 78].map((x) => (
            <path
              key={x}
              d={`M${x} 50 Q${x - 4} 64 ${x + 2} 72`}
              fill="none"
              stroke="#FF8FA3"
              strokeWidth="7"
              strokeLinecap="round"
            />
          ))}
          {[22, 34, 46, 54, 66, 78].map((x) => (
            <path
              key={`o-${x}`}
              d={`M${x} 50 Q${x - 4} 64 ${x + 2} 72`}
              fill="none"
              stroke={NAVY}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          ))}
          <circle cx="43" cy="35" r="3" fill={NAVY} />
          <circle cx="57" cy="35" r="3" fill={NAVY} />
          <path d="M44 42 Q50 47 56 42" fill="none" stroke={NAVY} strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case 'crab':
      return (
        <>
          <circle cx="26" cy="28" r="9" fill="#FF6B6B" stroke={NAVY} strokeWidth="3" />
          <circle cx="74" cy="28" r="9" fill="#FF6B6B" stroke={NAVY} strokeWidth="3" />
          <ellipse cx="50" cy="50" rx="22" ry="16" fill="#FF6B6B" stroke={NAVY} strokeWidth="3.5" />
          <path d="M28 54 L16 62 M28 48 L15 52 M72 54 L84 62 M72 48 L85 52" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
          <circle cx="42" cy="40" r="3" fill={NAVY} />
          <circle cx="58" cy="40" r="3" fill={NAVY} />
          <path d="M43 52 Q50 57 57 52" fill="none" stroke={NAVY} strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case 'starfish':
      return (
        <>
          <path
            d="M50 14 L59 35 L82 37 L64 52 L70 74 L50 62 L30 74 L36 52 L18 37 L41 35 Z"
            fill="#FFB020"
            stroke={NAVY}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="43" cy="44" r="3" fill={NAVY} />
          <circle cx="57" cy="44" r="3" fill={NAVY} />
          <path d="M44 52 Q50 56 56 52" fill="none" stroke={NAVY} strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case 'ladybug':
      return (
        <>
          <circle cx="50" cy="26" r="10" fill={NAVY} />
          <ellipse cx="50" cy="50" rx="20" ry="22" fill="#EB5757" stroke={NAVY} strokeWidth="3.5" />
          <line x1="50" y1="28" x2="50" y2="72" stroke={NAVY} strokeWidth="3" />
          <circle cx="40" cy="42" r="4" fill={NAVY} />
          <circle cx="60" cy="42" r="4" fill={NAVY} />
          <circle cx="41" cy="57" r="3.5" fill={NAVY} />
          <circle cx="59" cy="57" r="3.5" fill={NAVY} />
        </>
      );
    case 'snail':
      return (
        <>
          <path d="M22 64 Q48 64 78 58 Q84 56 80 50 Q74 44 68 50 L24 58 Z" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
          <circle cx="42" cy="42" r="18" fill="#F4A261" stroke={NAVY} strokeWidth="3.5" />
          <path d="M42 42 m-8 0 a8 8 0 1 0 16 0 a6 6 0 1 0 -12 0" fill="none" stroke={NAVY} strokeWidth="2.5" />
          <path d="M74 46 L78 36 M79 48 L85 38" stroke={NAVY} strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case 'pumpkin':
      return (
        <>
          <path d="M47 22 Q50 13 55 15" fill="none" stroke="#27AE60" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="50" cy="48" rx="26" ry="20" fill="#FF8C42" stroke={NAVY} strokeWidth="3.5" />
          <ellipse cx="50" cy="48" rx="14" ry="20" fill="#FFA94D" stroke={NAVY} strokeWidth="2.5" />
          <ellipse cx="50" cy="48" rx="6" ry="20" fill="#FFB86B" stroke={NAVY} strokeWidth="2" />
        </>
      );
    case 'mushroom':
      return (
        <>
          <rect x="40" y="46" width="20" height="24" rx="8" fill="#FFF3D6" stroke={NAVY} strokeWidth="3.5" />
          <path d="M20 48 C20 24 80 24 80 48 Z" fill="#EB5757" stroke={NAVY} strokeWidth="3.5" />
          <circle cx="36" cy="36" r="4.5" fill="#FFFFFF" />
          <circle cx="52" cy="31" r="5" fill="#FFFFFF" />
          <circle cx="65" cy="39" r="4" fill="#FFFFFF" />
        </>
      );
    case 'broccoli':
    case 'tree':
    case 'forest':
      return (
        <>
          <rect x="43" y="46" width="14" height="24" rx="5" fill="#70C173" stroke={NAVY} strokeWidth="3" />
          <circle cx="36" cy="38" r="13" fill="#27AE60" stroke={NAVY} strokeWidth="3" />
          <circle cx="64" cy="38" r="13" fill="#27AE60" stroke={NAVY} strokeWidth="3" />
          <circle cx="50" cy="28" r="15" fill="#2ECC71" stroke={NAVY} strokeWidth="3" />
        </>
      );
    case 'spoon':
      return (
        <>
          <ellipse cx="50" cy="28" rx="13" ry="17" fill="#D9E6F2" stroke={NAVY} strokeWidth="3.5" />
          <rect x="46" y="43" width="8" height="30" rx="4" fill="#B8CEE3" stroke={NAVY} strokeWidth="3" />
        </>
      );
    case 'fork':
      return (
        <>
          <path d="M38 16 V34 M50 16 V34 M62 16 V34 M38 34 Q50 42 62 34" fill="none" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
          <rect x="46" y="38" width="8" height="34" rx="4" fill="#B8CEE3" stroke={NAVY} strokeWidth="3" />
        </>
      );
    case 'cup':
      return (
        <>
          <path d="M70 36 C82 36 82 54 70 54" fill="none" stroke={NAVY} strokeWidth="4" />
          <path d="M30 30 H70 V56 C70 66 61 70 50 70 C39 70 30 66 30 56 Z" fill="#77C7F2" stroke={NAVY} strokeWidth="3.5" />
          <ellipse cx="50" cy="30" rx="20" ry="5" fill="#EBF6FF" stroke={NAVY} strokeWidth="3" />
        </>
      );
    case 'bowl':
    case 'plate':
      return (
        <>
          <ellipse cx="50" cy="40" rx="28" ry="10" fill="#FFFFFF" stroke={NAVY} strokeWidth="3.5" />
          <path d="M22 40 C24 64 76 64 78 40 Z" fill="#FFD166" stroke={NAVY} strokeWidth="3.5" />
        </>
      );
    case 'mountain':
    case 'hill':
      return (
        <>
          <polygon points="14,70 42,24 70,70" fill="#5AA9E6" stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="44,70 66,32 88,70" fill="#77C7F2" stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="35,36 42,24 49,36" fill="#FFFFFF" />
        </>
      );
    case 'river':
    case 'lake':
    case 'waterfall':
      return (
        <>
          <rect x="14" y="20" width="72" height="52" rx="14" fill="#D6F2FF" stroke={NAVY} strokeWidth="3" />
          <path d="M20 40 Q36 32 50 40 T80 40" fill="none" stroke="#2F80ED" strokeWidth="5" strokeLinecap="round" />
          <path d="M20 56 Q36 48 50 56 T80 56" fill="none" stroke="#5AA9E6" strokeWidth="5" strokeLinecap="round" />
        </>
      );
    case 'island':
      return (
        <>
          <rect x="14" y="54" width="72" height="16" rx="8" fill="#5AA9E6" stroke={NAVY} strokeWidth="2.5" />
          <path d="M26 56 C30 40 70 40 74 56 Z" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
          <path d="M52 44 V26" stroke="#8D5524" strokeWidth="4" strokeLinecap="round" />
          <path d="M52 26 Q40 20 34 28 M52 26 Q64 20 70 28" fill="none" stroke="#27AE60" strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case 'violin':
    case 'flute':
    case 'keyboard':
      return (
        <>
          <rect x="18" y="26" width="64" height="40" rx="10" fill="#FFF4CC" stroke={NAVY} strokeWidth="3.5" />
          <path d="M40 54 V32 L62 28 V50" fill="none" stroke="#2F80ED" strokeWidth="4" strokeLinecap="round" />
          <circle cx="35" cy="54" r="6" fill="#2F80ED" />
          <circle cx="57" cy="50" r="6" fill="#2F80ED" />
        </>
      );
    case 'calendar':
    case 'dictionary':
      return (
        <>
          <rect x="24" y="20" width="52" height="52" rx="10" fill="#FFFFFF" stroke={NAVY} strokeWidth="3.5" />
          <rect x="24" y="20" width="52" height="16" rx="8" fill="#EB5757" stroke={NAVY} strokeWidth="3" />
          <path d="M36 48 H64 M36 58 H56" stroke="#2F80ED" strokeWidth="3.5" strokeLinecap="round" />
        </>
      );
    default: {
      const category = WORD_CATEGORY[slug] ?? 'object';
      if (category === 'mammal' || category === 'bird') {
        return (
          <>
            <circle cx="34" cy="28" r="8" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
            <circle cx="66" cy="28" r="8" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
            <circle cx="50" cy="48" r="22" fill="#FFE082" stroke={NAVY} strokeWidth="3.5" />
            <circle cx="42" cy="45" r="3" fill={NAVY} />
            <circle cx="58" cy="45" r="3" fill={NAVY} />
            <path d="M43 55 Q50 61 57 55" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
          </>
        );
      }
      if (category === 'sea') {
        return (
          <>
            <ellipse cx="48" cy="46" rx="22" ry="15" fill="#77C7F2" stroke={NAVY} strokeWidth="3.5" />
            <polygon points="68,46 84,34 84,58" fill="#2F80ED" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
            <circle cx="38" cy="43" r="3" fill={NAVY} />
            <circle cx="20" cy="30" r="4" fill="#BAE6FD" stroke={NAVY} strokeWidth="2" />
          </>
        );
      }
      if (category === 'bug') {
        return (
          <>
            <ellipse cx="36" cy="36" rx="14" ry="9" fill="#BAE6FD" stroke={NAVY} strokeWidth="2.5" />
            <ellipse cx="64" cy="36" rx="14" ry="9" fill="#BAE6FD" stroke={NAVY} strokeWidth="2.5" />
            <ellipse cx="50" cy="48" rx="9" ry="18" fill="#FFB020" stroke={NAVY} strokeWidth="3.5" />
            <path d="M46 28 L41 18 M54 28 L59 18" stroke={NAVY} strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      }
      if (category === 'produce') {
        return (
          <>
            <path d="M50 24 C56 15 65 18 62 26 C56 28 52 26 50 24 Z" fill="#27AE60" stroke={NAVY} strokeWidth="2.5" />
            <circle cx="50" cy="49" r="21" fill="#8CD867" stroke={NAVY} strokeWidth="3.5" />
            <ellipse cx="42" cy="42" rx="4" ry="7" fill="#C9F4B4" transform="rotate(-20 42 42)" />
          </>
        );
      }
      if (category === 'kitchen') {
        return (
          <>
            <rect x="26" y="34" width="48" height="32" rx="10" fill="#D9E6F2" stroke={NAVY} strokeWidth="3.5" />
            <path d="M22 34 H78" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
            <rect x="43" y="24" width="14" height="8" rx="4" fill="#FFB020" stroke={NAVY} strokeWidth="2.5" />
          </>
        );
      }
      if (category === 'nature') {
        return (
          <>
            <circle cx="68" cy="26" r="10" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
            <path d="M16 66 Q38 42 54 58 T84 66 Z" fill="#8CD867" stroke={NAVY} strokeWidth="3" />
            <path d="M22 36 Q32 28 44 36" fill="none" stroke="#5AA9E6" strokeWidth="4" strokeLinecap="round" />
          </>
        );
      }
      return (
        <>
          <rect x="24" y="24" width="52" height="44" rx="14" fill="#FFE8A3" stroke={NAVY} strokeWidth="3.5" />
          <circle cx="50" cy="46" r="13" fill="#77C7F2" stroke={NAVY} strokeWidth="3" />
          <path d="M44 46 L48 50 L57 41" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    }
  }
}

/**
 * Illustrated SVG hint for IOE Q9 picture-cloze questions when WebP artwork is not yet generated.
 * Displays a recognizable picture + optional Vietnamese caption (never raw topic codes like "t10").
 */
export function IoeQ9PictureSvg({ wordSlug, captionVi, className }: IoeQ9ArtSvgProps) {
  return (
    <div
      className={className}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        gap: 2,
      }}
    >
      <svg
        viewBox="0 0 100 84"
        style={{ width: '100%', height: captionVi ? '78%' : '92%', display: 'block' }}
        aria-hidden="true"
        focusable="false"
      >
        <rect x="4" y="4" width="92" height="76" rx="16" fill="#F0F8FF" />
        {renderIllustration(wordSlug)}
      </svg>
      {captionVi ? (
        <span
          style={{
            fontFamily: 'var(--font-ui)',
            fontSize: 15,
            lineHeight: '18px',
            fontWeight: 800,
            color: NAVY,
            textAlign: 'center',
          }}
        >
          {captionVi}
        </span>
      ) : null}
    </div>
  );
}
