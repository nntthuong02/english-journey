import type { ReactNode } from 'react';

export interface IslandArtSvgProps {
  topicId: string;
  title?: string;
  className?: string;
}

const NAVY = '#1F2A44';

function renderTopicSubject(topicId: string): ReactNode {
  switch (topicId.toLowerCase()) {
    case 't09': // Toys: beach ball + stacked blocks
      return (
        <g>
          {/* Toy blocks */}
          <rect
            x="30"
            y="70"
            width="26"
            height="24"
            rx="5"
            fill="#FF7B7B"
            stroke={NAVY}
            strokeWidth="3"
          />
          <rect
            x="44"
            y="49"
            width="24"
            height="23"
            rx="5"
            fill="#FFD166"
            stroke={NAVY}
            strokeWidth="3"
          />
          <path
            d="M38 82 L43 75 L48 82 M40 80 H46"
            fill="none"
            stroke={NAVY}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Beach ball */}
          <circle cx="82" cy="79" r="19" fill="#FFFFFF" stroke={NAVY} strokeWidth="3" />
          <path
            d="M82 60 A19 19 0 0 1 99 71 L82 79 Z"
            fill="#2F80ED"
            stroke={NAVY}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M82 60 A19 19 0 0 0 65 71 L82 79 Z"
            fill="#FFB020"
            stroke={NAVY}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M67 91 A19 19 0 0 0 97 91 L82 79 Z"
            fill="#27AE60"
            stroke={NAVY}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="82" cy="79" r="4" fill="#FFFFFF" stroke={NAVY} strokeWidth="2.5" />
        </g>
      );

    case 't10': // Pets & farm animals: cute puppy + duckling
      return (
        <g>
          {/* Puppy */}
          <ellipse cx="56" cy="87" rx="18" ry="13" fill="#E89E54" stroke={NAVY} strokeWidth="3" />
          <ellipse
            cx="42"
            cy="64"
            rx="7"
            ry="13"
            transform="rotate(14 42 64)"
            fill="#B5682D"
            stroke={NAVY}
            strokeWidth="3"
          />
          <ellipse
            cx="72"
            cy="64"
            rx="7"
            ry="13"
            transform="rotate(-14 72 64)"
            fill="#B5682D"
            stroke={NAVY}
            strokeWidth="3"
          />
          <circle cx="57" cy="65" r="17" fill="#F6B872" stroke={NAVY} strokeWidth="3" />
          <ellipse cx="57" cy="70" rx="8" ry="6" fill="#FFF3DF" />
          <circle cx="51" cy="63" r="2.6" fill={NAVY} />
          <circle cx="63" cy="63" r="2.6" fill={NAVY} />
          <ellipse cx="57" cy="68" rx="3.2" ry="2.2" fill={NAVY} />
          <path
            d="M53 73 Q57 76 61 73"
            fill="none"
            stroke={NAVY}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Little duckling */}
          <circle cx="91" cy="87" r="10" fill="#FFE055" stroke={NAVY} strokeWidth="3" />
          <circle cx="91" cy="74" r="8.5" fill="#FFE055" stroke={NAVY} strokeWidth="3" />
          <circle cx="89" cy="73" r="1.8" fill={NAVY} />
          <path
            d="M97 74 L105 76 L97 79 Z"
            fill="#FF8C2E"
            stroke={NAVY}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </g>
      );

    case 't11': // Wild animals: friendly lion cub
      return (
        <g>
          {/* Mane */}
          <circle cx="66" cy="68" r="25" fill="#EA7B2D" stroke={NAVY} strokeWidth="3" />
          {/* Ears */}
          <circle cx="48" cy="49" r="7" fill="#F8B951" stroke={NAVY} strokeWidth="3" />
          <circle cx="84" cy="49" r="7" fill="#F8B951" stroke={NAVY} strokeWidth="3" />
          {/* Body */}
          <path
            d="M50 86 Q66 78 82 86 L80 99 Q66 102 52 99 Z"
            fill="#F8B951"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Face */}
          <circle cx="66" cy="68" r="17" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
          <ellipse cx="66" cy="73" rx="8" ry="5.5" fill="#FFF4D6" />
          <circle cx="60" cy="65" r="2.5" fill={NAVY} />
          <circle cx="72" cy="65" r="2.5" fill={NAVY} />
          <polygon points="63,70 69,70 66,74" fill={NAVY} />
          <path
            d="M62 76 Q66 79 70 76"
            fill="none"
            stroke={NAVY}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      );

    case 't12': // Food: cake + burger/sandwich
      return (
        <g>
          {/* Cake */}
          <rect
            x="34"
            y="69"
            width="40"
            height="26"
            rx="6"
            fill="#FFD49E"
            stroke={NAVY}
            strokeWidth="3"
          />
          <path
            d="M34 74 Q42 82 49 74 Q55 82 62 74 Q68 82 74 74 L74 69 Q74 63 68 63 L40 63 Q34 63 34 69 Z"
            fill="#FF7EA5"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="54" cy="57" r="6" fill="#EB5757" stroke={NAVY} strokeWidth="2.8" />
          <path
            d="M54 51 Q57 46 61 48"
            fill="none"
            stroke="#27AE60"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Burger */}
          <path
            d="M77 80 Q91 66 105 80 Z"
            fill="#F5A642"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect
            x="76"
            y="80"
            width="30"
            height="6"
            rx="3"
            fill="#27AE60"
            stroke={NAVY}
            strokeWidth="2.5"
          />
          <rect
            x="76"
            y="86"
            width="30"
            height="6"
            rx="3"
            fill="#8D4E2A"
            stroke={NAVY}
            strokeWidth="2.5"
          />
          <rect
            x="77"
            y="92"
            width="28"
            height="7"
            rx="3.5"
            fill="#F5A642"
            stroke={NAVY}
            strokeWidth="3"
          />
        </g>
      );

    case 't13': // Fruits, vegetables & drinks: apple + carrot + juice cup
      return (
        <g>
          {/* Apple */}
          <path
            d="M48 64 C38 64 33 74 36 86 C39 95 45 97 49 95 C53 97 59 95 62 86 C65 74 60 64 48 64 Z"
            fill="#EB5757"
            stroke={NAVY}
            strokeWidth="3"
          />
          <path
            d="M49 64 Q51 56 56 54"
            fill="none"
            stroke={NAVY}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <ellipse
            cx="55"
            cy="58"
            rx="5"
            ry="3"
            transform="rotate(-25 55 58)"
            fill="#27AE60"
            stroke={NAVY}
            strokeWidth="2.2"
          />
          {/* Carrot */}
          <path
            d="M64 68 L74 96 L79 68 Z"
            fill="#FF8C2E"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M68 68 Q66 57 71 57 Q74 56 76 68"
            fill="#4CD084"
            stroke={NAVY}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Juice cup */}
          <path
            d="M84 68 L104 68 L100 96 L88 96 Z"
            fill="#FFE066"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M94 68 L98 52 L106 50"
            fill="none"
            stroke="#2F80ED"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="94" cy="82" r="5" fill="#FF8C2E" stroke={NAVY} strokeWidth="2.2" />
        </g>
      );

    case 't14': // Clothes: t-shirt + sun hat
      return (
        <g>
          {/* T-shirt */}
          <path
            d="M36 61 L48 56 Q56 62 64 56 L76 61 L82 74 L72 78 L69 72 L69 96 L43 96 L43 72 L40 78 L30 74 Z"
            fill="#4DA3FF"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M56 71 L58 76 L63 76 L59 79 L61 84 L56 81 L51 84 L53 79 L49 76 L54 76 Z"
            fill="#FFD166"
            stroke={NAVY}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Sun hat */}
          <ellipse cx="90" cy="89" rx="20" ry="7" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
          <path
            d="M77 87 Q78 68 90 68 Q102 68 103 87 Z"
            fill="#FFE07D"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M77 83 Q90 86 103 83" fill="none" stroke="#EB5757" strokeWidth="4" />
        </g>
      );

    case 't15': // My house: cozy cottage
      return (
        <g>
          <rect
            x="42"
            y="64"
            width="52"
            height="33"
            rx="4"
            fill="#FFF7E2"
            stroke={NAVY}
            strokeWidth="3"
          />
          <polygon
            points="34,66 68,42 102,66"
            fill="#FF6B6B"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect
            x="79"
            y="45"
            width="9"
            height="14"
            rx="2"
            fill="#E07A5F"
            stroke={NAVY}
            strokeWidth="2.8"
          />
          <rect
            x="52"
            y="75"
            width="15"
            height="22"
            rx="3"
            fill="#B67438"
            stroke={NAVY}
            strokeWidth="2.8"
          />
          <circle cx="63" cy="86" r="2" fill="#FFD166" />
          <rect
            x="73"
            y="74"
            width="14"
            height="13"
            rx="3"
            fill="#77C7F2"
            stroke={NAVY}
            strokeWidth="2.6"
          />
        </g>
      );

    case 't16': // Feelings: happy sun face + heart + star
      return (
        <g>
          <circle cx="62" cy="74" r="21" fill="#FFD166" stroke={NAVY} strokeWidth="3" />
          <circle cx="55" cy="70" r="2.6" fill={NAVY} />
          <circle cx="69" cy="70" r="2.6" fill={NAVY} />
          <circle cx="50" cy="76" r="3" fill="#FF8F74" />
          <circle cx="74" cy="76" r="3" fill="#FF8F74" />
          <path
            d="M54 78 Q62 86 70 78"
            fill="none"
            stroke={NAVY}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Heart */}
          <path
            d="M93 64 C93 58 85 57 85 63 C85 69 93 75 93 75 C93 75 101 69 101 63 C101 57 93 58 93 64 Z"
            fill="#FF6B7D"
            stroke={NAVY}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Little cheerful star */}
          <path
            d="M40 53 L43 59 L49 60 L44 64 L46 70 L40 67 L34 70 L36 64 L31 60 L37 59 Z"
            fill="#77C7F2"
            stroke={NAVY}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </g>
      );

    case 't17': // Weather: sun + rainbow + cloud + raindrops
      return (
        <g>
          {/* Sun */}
          <circle cx="50" cy="56" r="12" fill="#FFB020" stroke={NAVY} strokeWidth="3" />
          {/* Rainbow arc */}
          <path
            d="M44 79 A24 24 0 0 1 92 79"
            fill="none"
            stroke="#FF6B6B"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M49 79 A19 19 0 0 1 87 79"
            fill="none"
            stroke="#FFD166"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M54 79 A14 14 0 0 1 82 79"
            fill="none"
            stroke="#4DA3FF"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Fluffy cloud */}
          <path
            d="M48 84 Q42 84 42 78 Q42 72 49 72 Q52 65 60 66 Q68 65 71 72 Q78 72 78 78 Q78 84 71 84 Z"
            fill="#FFFFFF"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Raindrops */}
          <path
            d="M52 89 Q49 95 52 97 Q55 95 52 89 Z"
            fill="#2F80ED"
            stroke={NAVY}
            strokeWidth="2"
          />
          <path
            d="M66 89 Q63 95 66 97 Q69 95 66 89 Z"
            fill="#2F80ED"
            stroke={NAVY}
            strokeWidth="2"
          />
        </g>
      );

    case 't18': // Jobs: medical kit + builder/chef hat
      return (
        <g>
          {/* Medical bag */}
          <path
            d="M48 64 V58 Q48 54 52 54 H66 Q70 54 70 58 V64"
            fill="none"
            stroke={NAVY}
            strokeWidth="3"
          />
          <rect
            x="36"
            y="64"
            width="44"
            height="31"
            rx="7"
            fill="#FFFFFF"
            stroke={NAVY}
            strokeWidth="3"
          />
          <path
            d="M55 72 H61 V77 H66 V83 H61 V88 H55 V83 H50 V77 H55 Z"
            fill="#EB5757"
            stroke={NAVY}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Hard hat */}
          <path
            d="M77 88 Q78 70 92 70 Q106 70 107 88 Z"
            fill="#FFB020"
            stroke={NAVY}
            strokeWidth="3"
          />
          <rect
            x="74"
            y="87"
            width="36"
            height="6"
            rx="3"
            fill="#FFD166"
            stroke={NAVY}
            strokeWidth="2.8"
          />
          <rect
            x="89"
            y="68"
            width="6"
            height="12"
            rx="2"
            fill="#FFF3C4"
            stroke={NAVY}
            strokeWidth="2"
          />
        </g>
      );

    case 't19': // Transportation: little red bus + sailboat
      return (
        <g>
          {/* Bus */}
          <rect
            x="33"
            y="64"
            width="52"
            height="27"
            rx="8"
            fill="#FF6B6B"
            stroke={NAVY}
            strokeWidth="3"
          />
          <rect
            x="39"
            y="69"
            width="12"
            height="10"
            rx="2"
            fill="#CFEFFF"
            stroke={NAVY}
            strokeWidth="2.3"
          />
          <rect
            x="55"
            y="69"
            width="12"
            height="10"
            rx="2"
            fill="#CFEFFF"
            stroke={NAVY}
            strokeWidth="2.3"
          />
          <rect
            x="71"
            y="69"
            width="9"
            height="10"
            rx="2"
            fill="#CFEFFF"
            stroke={NAVY}
            strokeWidth="2.3"
          />
          <circle cx="46" cy="92" r="6.5" fill="#1F2A44" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="72" cy="92" r="6.5" fill="#1F2A44" stroke="#FFFFFF" strokeWidth="2" />
          {/* Sailboat */}
          <polygon
            points="94,54 94,81 110,81"
            fill="#FFFFFF"
            stroke={NAVY}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M84 84 H110 L105 93 H89 Z"
            fill="#2F80ED"
            stroke={NAVY}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        </g>
      );

    case 't20': // Places: park slide + wooden signpost
      return (
        <g>
          {/* Park slide */}
          <path
            d="M40 94 V59 L54 59 Q58 76 74 91 L68 95 Q52 82 47 68 V94"
            fill="#FF8F74"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <line
            x1="36"
            y1="68"
            x2="45"
            y2="68"
            stroke={NAVY}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <line
            x1="36"
            y1="78"
            x2="45"
            y2="78"
            stroke={NAVY}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <line
            x1="36"
            y1="88"
            x2="45"
            y2="88"
            stroke={NAVY}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Signpost */}
          <rect
            x="87"
            y="60"
            width="6"
            height="35"
            rx="2"
            fill="#B67438"
            stroke={NAVY}
            strokeWidth="2.8"
          />
          <path
            d="M74 62 H102 L107 68 L102 74 H74 Z"
            fill="#FFD166"
            stroke={NAVY}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M78 77 H104 V87 H78 L73 82 Z"
            fill="#77C7F2"
            stroke={NAVY}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        </g>
      );

    case 't21': // Daily routines: alarm clock + toothbrush cup
      return (
        <g>
          {/* Alarm clock */}
          <circle cx="47" cy="59" r="6" fill="#FFB020" stroke={NAVY} strokeWidth="2.8" />
          <circle cx="71" cy="59" r="6" fill="#FFB020" stroke={NAVY} strokeWidth="2.8" />
          <circle cx="59" cy="76" r="18" fill="#FFFFFF" stroke={NAVY} strokeWidth="3" />
          <circle cx="59" cy="76" r="14" fill="#FFF7DE" stroke={NAVY} strokeWidth="2" />
          <path
            d="M59 67 V76 L65 80"
            fill="none"
            stroke={NAVY}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Toothbrush cup */}
          <path
            d="M84 74 H103 L100 96 H87 Z"
            fill="#6FD4C4"
            stroke={NAVY}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M90 74 L96 54" stroke="#2F80ED" strokeWidth="4" strokeLinecap="round" />
          <rect
            x="94"
            y="51"
            width="9"
            height="5"
            rx="2"
            fill="#FFFFFF"
            stroke={NAVY}
            strokeWidth="2"
          />
        </g>
      );

    case 't22': // Actions & sports: soccer ball + trophy
      return (
        <g>
          {/* Soccer ball */}
          <circle cx="53" cy="79" r="18" fill="#FFFFFF" stroke={NAVY} strokeWidth="3" />
          <polygon points="53,71 60,76 57,84 49,84 46,76" fill={NAVY} />
          <line x1="53" y1="71" x2="53" y2="62" stroke={NAVY} strokeWidth="2.4" />
          <line x1="60" y1="76" x2="68" y2="73" stroke={NAVY} strokeWidth="2.4" />
          <line x1="46" y1="76" x2="38" y2="73" stroke={NAVY} strokeWidth="2.4" />
          {/* Trophy */}
          <path
            d="M79 62 H103 V73 Q103 83 91 83 Q79 83 79 73 Z"
            fill="#FFB020"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M79 66 Q72 66 72 72 Q72 76 79 76" fill="none" stroke={NAVY} strokeWidth="2.6" />
          <path
            d="M103 66 Q110 66 110 72 Q110 76 103 76"
            fill="none"
            stroke={NAVY}
            strokeWidth="2.6"
          />
          <rect x="88" y="83" width="6" height="8" fill="#FFB020" stroke={NAVY} strokeWidth="2.6" />
          <rect
            x="81"
            y="91"
            width="20"
            height="6"
            rx="2"
            fill="#8D5524"
            stroke={NAVY}
            strokeWidth="2.6"
          />
        </g>
      );

    case 't23': // Describing words: big & small stars + magnifying glass
      return (
        <g>
          {/* Big star */}
          <path
            d="M52 49 L58 62 L72 64 L62 74 L64 88 L52 81 L40 88 L42 74 L32 64 L46 62 Z"
            fill="#FFB020"
            stroke={NAVY}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Small star */}
          <path
            d="M77 73 L80 79 L87 80 L82 85 L83 92 L77 88 L71 92 L72 85 L67 80 L74 79 Z"
            fill="#77C7F2"
            stroke={NAVY}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Magnifying glass */}
          <circle cx="94" cy="68" r="11" fill="#E6F4FF" stroke={NAVY} strokeWidth="3" />
          <line
            x1="102"
            y1="76"
            x2="111"
            y2="87"
            stroke="#8D5524"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <line
            x1="102"
            y1="76"
            x2="111"
            y2="87"
            stroke={NAVY}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      );

    case 't24': // Little words: treasure chest + glowing stars
    default:
      return (
        <g>
          {/* Treasure chest */}
          <path
            d="M40 72 Q40 57 64 57 Q88 57 88 72 Z"
            fill="#C97C3B"
            stroke={NAVY}
            strokeWidth="3"
          />
          <rect
            x="40"
            y="72"
            width="48"
            height="24"
            rx="5"
            fill="#B6682E"
            stroke={NAVY}
            strokeWidth="3"
          />
          <line x1="40" y1="72" x2="88" y2="72" stroke={NAVY} strokeWidth="3" />
          <rect
            x="60"
            y="68"
            width="8"
            height="11"
            rx="2"
            fill="#FFD166"
            stroke={NAVY}
            strokeWidth="2.5"
          />
          {/* Sparkle stars */}
          <path
            d="M98 54 L100 60 L106 62 L100 64 L98 70 L96 64 L90 62 L96 60 Z"
            fill="#FFD166"
            stroke={NAVY}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M37 52 L39 56 L43 57 L39 59 L37 63 L35 59 L31 57 L35 56 Z"
            fill="#77C7F2"
            stroke={NAVY}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      );
  }
}

/**
 * Tropical island SVG artwork for topics t09-t24 matching the sand, palm tree,
 * navy outline, and themed illustration style of t01-t08.
 */
export function IslandArtSvg({ topicId, title, className }: IslandArtSvgProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 160 144"
      role="img"
      aria-label={title ?? `Đảo ${topicId.toUpperCase()}`}
      focusable="false"
    >
      {/* Turquoise sea ripple */}
      <path
        d="M16 112 Q28 100 48 102 Q80 96 114 102 Q136 101 144 112 Q148 123 128 128 Q104 134 80 132 Q54 136 32 128 Q12 122 16 112 Z"
        fill="#44CCF7"
        stroke="#27A5DE"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Golden sand island rim */}
      <path
        d="M22 108 Q30 92 80 92 Q130 92 138 108 Q134 123 80 125 Q26 123 22 108 Z"
        fill="#FFD166"
        stroke={NAVY}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Green grass mound */}
      <path
        d="M29 102 Q42 84 80 84 Q118 84 131 102 Q122 113 80 114 Q38 113 29 102 Z"
        fill="#7AD853"
        stroke={NAVY}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Side bushes */}
      <path
        d="M27 101 Q23 88 33 88 Q37 82 44 89 Q48 96 42 103 Z"
        fill="#58BD3E"
        stroke={NAVY}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M114 99 Q116 86 125 87 Q131 84 134 94 Q134 102 124 103 Z"
        fill="#58BD3E"
        stroke={NAVY}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Palm tree trunk on right */}
      <path
        d="M107 95 Q116 66 104 42 L114 40 Q127 66 118 96 Z"
        fill="#B87439"
        stroke={NAVY}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M110 78 Q115 77 119 79"
        fill="none"
        stroke={NAVY}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M111 64 Q116 63 120 65"
        fill="none"
        stroke={NAVY}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Palm fronds */}
      <path
        d="M108 40 Q82 28 74 48 Q92 50 108 42 Z"
        fill="#69CC3E"
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M108 40 Q88 18 108 16 Q116 28 108 40 Z"
        fill="#7CE052"
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M109 40 Q134 22 142 40 Q126 48 109 42 Z"
        fill="#69CC3E"
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M109 41 Q132 48 134 64 Q118 58 109 42 Z"
        fill="#4CB835"
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M106 41 Q92 54 92 66 Q103 56 107 43 Z"
        fill="#4CB835"
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Coconuts */}
      <circle cx="104" cy="45" r="5" fill="#9E5A27" stroke={NAVY} strokeWidth="2.5" />
      <circle cx="113" cy="46" r="5" fill="#9E5A27" stroke={NAVY} strokeWidth="2.5" />

      {/* Topic-specific object */}
      {renderTopicSubject(topicId)}
    </svg>
  );
}
