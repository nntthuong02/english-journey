import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getWordImageSrc } from '../../app/learningProgress';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import {
  PhonicsPackIconSvg,
  SyllableClapSvg,
  type PhonicsPackVisual,
} from '../../assets/placeholder';
import { player } from '../../audio';
import {
  AudioButton,
  Button,
  FeedbackToast,
  LetterTile,
  WordImage,
  segmentPhonics,
  type AudioButtonState,
} from '../../components';
import type { Word } from '../../content/types';
import { sessionsRepo } from '../../db';
import { nowIso } from '../../db/utils';
import { LessonHeader } from '../shared/LessonHeader';
import { buildWordLookup, playGuideVi } from '../shared/storyHelpers';
import styles from './PhonicsScreen.module.css';

type PhonicsPackId = PhonicsPackVisual;

const PACK_META: ReadonlyArray<{
  id: PhonicsPackId;
  label: string;
  shortLabel: string;
  guideVi: string;
}> = [
  {
    id: 'alphabet',
    label: '1. Bảng chữ',
    shortLabel: 'Bảng chữ',
    guideVi: 'Chạm vào từng chữ cái để nghe âm và xem từ ví dụ nhé.',
  },
  {
    id: 'cvc',
    label: '2. Ghép CVC',
    shortLabel: 'Ghép CVC',
    guideVi: 'Chọn nguyên âm rồi chạm chữ đầu và chữ cuối để ghép từ 3 chữ cái nhé.',
  },
  {
    id: 'digraphs',
    label: '3. Âm ghép',
    shortLabel: 'Âm ghép',
    guideVi: 'Chạm vào âm ghép màu tím để nghe cách đọc và chọn từ đúng nhé.',
  },
  {
    id: 'rhyme',
    label: '4. Vần & nhịp',
    shortLabel: 'Vần & nhịp',
    guideVi: 'Tìm từ có cùng vần và đếm số tiếng của từ nhé.',
  },
];

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

interface AlphabetItem {
  letter: string;
  soundHint: string;
  wordId: string;
  fallbackEn: string;
  fallbackVi: string;
}

const ALPHABET_ITEMS: readonly AlphabetItem[] = [
  { letter: 'A', soundHint: '/æ/ · a ngắn', wordId: 'apple', fallbackEn: 'apple', fallbackVi: 'quả táo' },
  { letter: 'B', soundHint: '/b/ · bật môi', wordId: 'bag', fallbackEn: 'bag', fallbackVi: 'cái cặp' },
  { letter: 'C', soundHint: '/k/ · bật nhẹ', wordId: 'cat', fallbackEn: 'cat', fallbackVi: 'con mèo' },
  { letter: 'D', soundHint: '/d/ · đầu lưỡi', wordId: 'dog', fallbackEn: 'dog', fallbackVi: 'con chó' },
  { letter: 'E', soundHint: '/ɛ/ · e ngắn', wordId: 'egg', fallbackEn: 'egg', fallbackVi: 'quả trứng' },
  { letter: 'F', soundHint: '/f/ · thổi nhẹ', wordId: 'fish', fallbackEn: 'fish', fallbackVi: 'con cá' },
  { letter: 'G', soundHint: '/ɡ/ · gờ nhẹ', wordId: 'girl', fallbackEn: 'girl', fallbackVi: 'bạn gái' },
  { letter: 'H', soundHint: '/h/ · hà hơi', wordId: 'hat', fallbackEn: 'hat', fallbackVi: 'cái mũ' },
  { letter: 'I', soundHint: '/aɪ/ · /ɪ/ · i', wordId: 'ice_cream', fallbackEn: 'ice cream', fallbackVi: 'kem' },
  { letter: 'J', soundHint: '/dʒ/ · gi', wordId: 'juice', fallbackEn: 'juice', fallbackVi: 'nước ép' },
  { letter: 'K', soundHint: '/k/ · ca', wordId: 'kite', fallbackEn: 'kite', fallbackVi: 'con diều' },
  { letter: 'L', soundHint: '/l/ · uốn lưỡi', wordId: 'lion', fallbackEn: 'lion', fallbackVi: 'sư tử' },
  { letter: 'M', soundHint: '/m/ · mím môi', wordId: 'milk', fallbackEn: 'milk', fallbackVi: 'sữa' },
  { letter: 'N', soundHint: '/n/ · nờ nhẹ', wordId: 'notebook', fallbackEn: 'notebook', fallbackVi: 'quyển vở' },
  { letter: 'O', soundHint: '/ɑ/ · o mở', wordId: 'orange', fallbackEn: 'orange', fallbackVi: 'màu cam' },
  { letter: 'P', soundHint: '/p/ · bật hơi', wordId: 'pen', fallbackEn: 'pen', fallbackVi: 'cái bút mực' },
  { letter: 'Q', soundHint: '/kw/ · qu', wordId: 'quiet', fallbackEn: 'be quiet', fallbackVi: 'im lặng' },
  { letter: 'R', soundHint: '/r/ · cong lưỡi', wordId: 'ruler', fallbackEn: 'ruler', fallbackVi: 'thước kẻ' },
  { letter: 'S', soundHint: '/s/ · xì nhẹ', wordId: 'sun', fallbackEn: 'sun', fallbackVi: 'mặt trời' },
  { letter: 'T', soundHint: '/t/ · tờ nhẹ', wordId: 'tiger', fallbackEn: 'tiger', fallbackVi: 'con hổ' },
  { letter: 'U', soundHint: '/ʌ/ · ă ngắn', wordId: 'under', fallbackEn: 'under', fallbackVi: 'ở dưới' },
  { letter: 'V', soundHint: '/v/ · rung môi', wordId: 'van', fallbackEn: 'van', fallbackVi: 'xe tải nhỏ' },
  { letter: 'W', soundHint: '/w/ · tròn môi', wordId: 'water', fallbackEn: 'water', fallbackVi: 'nước' },
  { letter: 'X', soundHint: '/ks/ · ít-xì', wordId: 'box', fallbackEn: 'box', fallbackVi: 'cái hộp' },
  { letter: 'Y', soundHint: '/j/ · yờ', wordId: 'yellow', fallbackEn: 'yellow', fallbackVi: 'màu vàng' },
  { letter: 'Z', soundHint: '/z/ · dờ rung', wordId: 'zebra', fallbackEn: 'zebra', fallbackVi: 'ngựa vằn' },
];

interface CvcPreset {
  vowel: 'a' | 'e' | 'i' | 'o' | 'u';
  onsets: string[];
  codas: string[];
  words: Array<{ onset: string; coda: string; word: string; vi: string }>;
}

const CVC_PRESETS: readonly CvcPreset[] = [
  {
    vowel: 'a',
    onsets: ['c', 'b', 'h'],
    codas: ['t', 'g'],
    words: [
      { onset: 'c', coda: 't', word: 'cat', vi: 'con mèo' },
      { onset: 'b', coda: 'g', word: 'bag', vi: 'cái cặp' },
      { onset: 'h', coda: 't', word: 'hat', vi: 'cái mũ' },
      { onset: 'b', coda: 't', word: 'bat', vi: 'con dơi' },
    ],
  },
  {
    vowel: 'e',
    onsets: ['p', 'b', 'r'],
    codas: ['n', 'd'],
    words: [
      { onset: 'p', coda: 'n', word: 'pen', vi: 'cái bút mực' },
      { onset: 'b', coda: 'd', word: 'bed', vi: 'cái giường' },
      { onset: 'r', coda: 'd', word: 'red', vi: 'màu đỏ' },
    ],
  },
  {
    vowel: 'i',
    onsets: ['p', 's', 'b'],
    codas: ['g', 't'],
    words: [
      { onset: 'p', coda: 'g', word: 'pig', vi: 'con lợn' },
      { onset: 's', coda: 't', word: 'sit', vi: 'ngồi' },
      { onset: 'b', coda: 'g', word: 'big', vi: 'to lớn' },
    ],
  },
  {
    vowel: 'o',
    onsets: ['d', 'b', 'f'],
    codas: ['g', 'x'],
    words: [
      { onset: 'd', coda: 'g', word: 'dog', vi: 'con chó' },
      { onset: 'b', coda: 'x', word: 'box', vi: 'cái hộp' },
      { onset: 'f', coda: 'x', word: 'fox', vi: 'con cáo' },
    ],
  },
  {
    vowel: 'u',
    onsets: ['b', 's', 'c'],
    codas: ['s', 'n', 'p'],
    words: [
      { onset: 'b', coda: 's', word: 'bus', vi: 'xe buýt' },
      { onset: 's', coda: 'n', word: 'sun', vi: 'mặt trời' },
      { onset: 'c', coda: 'p', word: 'cup', vi: 'cái cốc' },
    ],
  },
];

interface DigraphItem {
  grapheme: string;
  kindLabel: string;
  sampleWord: string;
  sampleVi: string;
  quizOptions: string[];
  answerWord: string;
}

const DIGRAPH_ITEMS: readonly DigraphItem[] = [
  {
    grapheme: 'sh',
    kindLabel: 'Phụ âm ghép · /ʃ/',
    sampleWord: 'ship',
    sampleVi: 'con tàu',
    quizOptions: ['ship', 'pen', 'bag'],
    answerWord: 'ship',
  },
  {
    grapheme: 'ch',
    kindLabel: 'Phụ âm ghép · /tʃ/',
    sampleWord: 'chair',
    sampleVi: 'cái ghế',
    quizOptions: ['chair', 'book', 'ruler'],
    answerWord: 'chair',
  },
  {
    grapheme: 'th',
    kindLabel: 'Phụ âm ghép · /θ/',
    sampleWord: 'three',
    sampleVi: 'số ba',
    quizOptions: ['three', 'cat', 'dog'],
    answerWord: 'three',
  },
  {
    grapheme: 'wh',
    kindLabel: 'Phụ âm ghép · /w/',
    sampleWord: 'white',
    sampleVi: 'màu trắng',
    quizOptions: ['white', 'red', 'blue'],
    answerWord: 'white',
  },
  {
    grapheme: 'ck',
    kindLabel: 'Âm cuối · /k/',
    sampleWord: 'duck',
    sampleVi: 'con vịt',
    quizOptions: ['duck', 'fish', 'bird'],
    answerWord: 'duck',
  },
  {
    grapheme: 'ee',
    kindLabel: 'Nguyên âm đôi · /iː/',
    sampleWord: 'green',
    sampleVi: 'màu xanh lá',
    quizOptions: ['green', 'pink', 'box'],
    answerWord: 'green',
  },
  {
    grapheme: 'oo',
    kindLabel: 'Nguyên âm đôi · /ʊ/',
    sampleWord: 'book',
    sampleVi: 'quyển sách',
    quizOptions: ['book', 'pen', 'bag'],
    answerWord: 'book',
  },
  {
    grapheme: 'oa',
    kindLabel: 'Nguyên âm đôi · /oʊ/',
    sampleWord: 'boat',
    sampleVi: 'con thuyền',
    quizOptions: ['boat', 'car', 'bus'],
    answerWord: 'boat',
  },
];

interface RhymeRound {
  family: string;
  target: string;
  options: string[];
  answer: string;
}

const RHYME_ROUNDS: readonly RhymeRound[] = [
  { family: '-at', target: 'cat', options: ['hat', 'pen', 'dog'], answer: 'hat' },
  { family: '-en', target: 'pen', options: ['ten', 'bag', 'sun'], answer: 'ten' },
  { family: '-ig', target: 'pig', options: ['big', 'box', 'cup'], answer: 'big' },
  { family: '-un', target: 'sun', options: ['run', 'cat', 'bed'], answer: 'run' },
];

const SYLLABLE_WORD_IDS = ['pencil', 'eraser', 'notebook', 'pen', 'banana', 'apple'] as const;

function parsePackParam(rawPack?: string | null, rawState?: string | null): PhonicsPackId {
  const val = (rawState || rawPack || '').toLowerCase();
  if (val === 'cvc' || val === 'p2') return 'cvc';
  if (val === 'digraphs' || val === 'digraph' || val === 'p3' || val === 'p4') return 'digraphs';
  if (val === 'rhyme' || val === 'syllable' || val === 'p5') return 'rhyme';
  return 'alphabet';
}

function renderColoredWord(text: string) {
  return segmentPhonics(text).map((seg, idx) => (
    <span key={`${seg.text}-${idx}`} className={styles[`phonics_${seg.kind}`]}>
      {seg.text}
    </span>
  ));
}

export function PhonicsScreen() {
  const { pack: routePack } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const wordLookup = useMemo(() => buildWordLookup(), []);
  const initialPack = parsePackParam(routePack, searchParams.get('state'));
  const preferredVoiceRate = resolveProfileVoiceRate(activeProfile);
  const hasPreviewState = searchParams.has('state');

  const [pack, setPack] = useState<PhonicsPackId>(initialPack);
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');
  const [wordAudioState, setWordAudioState] = useState<AudioButtonState>('idle');
  const [slowAudioState, setSlowAudioState] = useState<AudioButtonState>('idle');
  const awardedKeysRef = useRef<Set<string>>(new Set());

  // P1 state
  const [selectedLetter, setSelectedLetter] = useState<string>('A');

  // P2 state
  const [cvcVowel, setCvcVowel] = useState<CvcPreset['vowel']>('a');
  const [cvcOnset, setCvcOnset] = useState<string>('c');
  const [cvcCoda, setCvcCoda] = useState<string>('t');

  // P3/P4 state
  const [selectedDigraph, setSelectedDigraph] = useState<string>('sh');
  const [digraphChoice, setDigraphChoice] = useState<string | null>(null);

  // P5 state
  const [rhymeIdx, setRhymeIdx] = useState(0);
  const [rhymeChoice, setRhymeChoice] = useState<string | null>(null);
  const [syllableIdx, setSyllableIdx] = useState(0);
  const [syllableGuess, setSyllableGuess] = useState<number | null>(null);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    setPack(parsePackParam(routePack, searchParams.get('state')));
  }, [routePack, searchParams]);

  useEffect(() => {
    return () => {
      player.stop();
    };
  }, []);

  const currentPackMeta = PACK_META.find((item) => item.id === pack) ?? PACK_META[0];
  const activePackIndex = PACK_META.findIndex((item) => item.id === pack) + 1;

  const awardPhonicsStar = (milestoneKey: string) => {
    if (!activeProfile || hasPreviewState || awardedKeysRef.current.has(milestoneKey)) return;
    awardedKeysRef.current.add(milestoneKey);
    const ts = nowIso();
    void sessionsRepo.create({
      profileId: activeProfile.id,
      type: 'phonics',
      topicId: 'phonics',
      startedAt: ts,
      endedAt: ts,
      stars: 1,
      items: [{ correct: true }],
    });
  };

  const playWordText = (text: string, slow = false) => {
    const setState = slow ? setSlowAudioState : setWordAudioState;
    setState('playing');
    void player
      .play(`phonics_${text.toLowerCase().replace(/\s+/g, '_')}`, {
        kind: 'word',
        lang: 'en-US',
        rate: slow ? 'slow' : preferredVoiceRate,
        text,
        onEnd: () => setState('idle'),
        onError: () => setState('idle'),
      })
      .then((res) => {
        if (!res.ok) setState('idle');
      });
  };

  const handleSelectPack = (nextPack: PhonicsPackId) => {
    setPack(nextPack);
    setSearchParams({ state: nextPack }, { replace: true });
  };

  // P1 derived
  const activeAlpha =
    ALPHABET_ITEMS.find((item) => item.letter === selectedLetter) ?? ALPHABET_ITEMS[0];
  const alphaWordData: Word | undefined = wordLookup.get(activeAlpha.wordId.toLowerCase());
  const alphaEn = alphaWordData?.word ?? activeAlpha.fallbackEn;
  const alphaVi = alphaWordData?.vi ?? activeAlpha.fallbackVi;
  const alphaImgSrc = alphaWordData ? getWordImageSrc(alphaWordData) : `/img/words/${activeAlpha.wordId}.webp`;

  // P2 derived
  const activeCvcPreset = CVC_PRESETS.find((item) => item.vowel === cvcVowel) ?? CVC_PRESETS[0];
  const builtCvcString = `${cvcOnset}${cvcVowel}${cvcCoda}`;
  const matchedCvc =
    activeCvcPreset.words.find((w) => w.word === builtCvcString) ??
    activeCvcPreset.words.find((w) => w.onset === cvcOnset) ??
    activeCvcPreset.words[0];
  const cvcWordData = wordLookup.get(builtCvcString) ?? wordLookup.get(matchedCvc.word);
  const cvcDisplayWord = cvcWordData?.word ?? builtCvcString;
  const cvcMeaningVi =
    wordLookup.get(builtCvcString)?.vi ??
    (builtCvcString === matchedCvc.word ? matchedCvc.vi : 'Từ ghép thử · thử ghép từ gợi ý');
  const cvcImgSrc = cvcWordData ? getWordImageSrc(cvcWordData) : `/img/words/${cvcDisplayWord}.webp`;

  const handleSelectCvcVowel = (vowel: CvcPreset['vowel']) => {
    const preset = CVC_PRESETS.find((p) => p.vowel === vowel) ?? CVC_PRESETS[0];
    setCvcVowel(vowel);
    setCvcOnset(preset.words[0].onset);
    setCvcCoda(preset.words[0].coda);
    playWordText(preset.words[0].word);
  };

  // P3 derived
  const activeDigraph =
    DIGRAPH_ITEMS.find((item) => item.grapheme === selectedDigraph) ?? DIGRAPH_ITEMS[0];
  const digraphWordData = wordLookup.get(activeDigraph.sampleWord);
  const digraphImgSrc = digraphWordData
    ? getWordImageSrc(digraphWordData)
    : `/img/words/${activeDigraph.sampleWord}.webp`;
  const digraphStatus =
    digraphChoice === null
      ? 'idle'
      : digraphChoice === activeDigraph.answerWord
        ? 'correct'
        : 'wrong';

  // P5 derived
  const activeRhyme = RHYME_ROUNDS[rhymeIdx % RHYME_ROUNDS.length];
  const rhymeWordData = wordLookup.get(activeRhyme.target);
  const rhymeStatus =
    rhymeChoice === null
      ? 'idle'
      : rhymeChoice === activeRhyme.answer
        ? 'correct'
        : 'wrong';

  const syllableWordId = SYLLABLE_WORD_IDS[syllableIdx % SYLLABLE_WORD_IDS.length];
  const syllableWord = wordLookup.get(syllableWordId);
  const syllableParts = syllableWord?.syllables ?? ['pen', 'cil'];
  const syllableCount = syllableParts.length;
  const syllableStatus =
    syllableGuess === null ? 'idle' : syllableGuess === syllableCount ? 'correct' : 'wrong';

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title="Phonics"
          subtitle={`Âm & vần tiếng Anh · ${currentPackMeta.shortLabel}`}
          progressValue={activePackIndex}
          progressMax={PACK_META.length}
          progressLabel="Tiến độ Phonics"
          audioState={guideState}
          onBack={() => navigate('/map')}
          onAudioGuide={() =>
            playGuideVi(`s19_${pack}`, currentPackMeta.guideVi, guideState, setGuideState)
          }
          backAriaLabel="Quay lại bản đồ phiêu lưu"
        />

        <section className={styles.cardShell} aria-label="Hoạt động Phonics">
          <div className={styles.topTabsBar}>
            <div className={styles.tabs} role="tablist" aria-label="Chọn phần học Phonics">
              {PACK_META.map((item) => {
                const isActive = item.id === pack;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`${styles.packTab} ${isActive ? styles.packTabActive : ''}`.trim()}
                    onClick={() => handleSelectPack(item.id)}
                  >
                    <PhonicsPackIconSvg pack={item.id} className={styles.packIcon} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {pack === 'alphabet' ? (
            <div className={styles.alphaLayout} aria-label="Bảng 26 chữ cái">
              <div className={styles.alphaGrid} role="group" aria-label="Chọn chữ cái">
                {ALPHABET_ITEMS.map((item) => {
                  const isVowel = VOWELS.has(item.letter);
                  const isSelected = item.letter === selectedLetter;
                  return (
                    <button
                      key={item.letter}
                      type="button"
                      className={`${styles.alphaTile} ${isVowel ? styles.alphaVowel : styles.alphaConsonant} ${
                        isSelected ? styles.alphaSelected : ''
                      }`.trim()}
                      aria-pressed={isSelected}
                      aria-label={`Chữ ${item.letter}`}
                      onClick={() => {
                        setSelectedLetter(item.letter);
                        playWordText(
                          wordLookup.get(item.wordId.toLowerCase())?.word ?? item.fallbackEn,
                        );
                      }}
                    >
                      <span className={styles.alphaUpper} lang="en">
                        {item.letter}
                      </span>
                      <span className={styles.alphaLower} lang="en">
                        {item.letter.toLowerCase()}
                      </span>
                    </button>
                  );
                })}
              </div>

              <aside className={styles.spotlightCard} aria-label="Chi tiết âm chữ cái">
                <div className={styles.spotlightTop}>
                  <div className={styles.bigLetterBox}>
                    <span
                      className={`${styles.bigLetter} ${
                        VOWELS.has(activeAlpha.letter) ? styles.phonics_vowel : styles.phonics_consonant
                      }`}
                      lang="en"
                    >
                      {activeAlpha.letter} {activeAlpha.letter.toLowerCase()}
                    </span>
                    <span className={styles.soundBadge}>{activeAlpha.soundHint}</span>
                  </div>
                  <div className={styles.spotlightImgWrap}>
                    <WordImage src={alphaImgSrc} alt={alphaEn} placeholderLabel={alphaEn} />
                  </div>
                </div>

                <div className={styles.wordSummary}>
                  <p className={styles.wordXl} lang="en">
                    {renderColoredWord(alphaEn)}
                  </p>
                  <p className={styles.meaningVi}>{alphaVi}</p>
                </div>

                <div className={styles.audioRow}>
                  <AudioButton
                    mode="normal"
                    state={wordAudioState}
                    onClick={() => playWordText(alphaEn, false)}
                    ariaLabel={`Nghe từ ${alphaEn}`}
                  />
                  <AudioButton
                    mode="slow"
                    state={slowAudioState}
                    onClick={() => playWordText(alphaEn, true)}
                    ariaLabel={`Nghe chậm từ ${alphaEn}`}
                  />
                </div>
              </aside>
            </div>
          ) : null}

          {pack === 'cvc' ? (
            <div className={styles.cvcLayout} aria-label="Ghép từ CVC">
              <div className={styles.cvcLeft}>
                <div className={styles.vowelPicker} role="group" aria-label="Chọn nguyên âm giữa">
                  <span className={styles.sectionLabel}>Chọn nguyên âm:</span>
                  <div className={styles.vowelButtons}>
                    {CVC_PRESETS.map((preset) => (
                      <button
                        key={preset.vowel}
                        type="button"
                        className={`${styles.vowelChip} ${
                          preset.vowel === cvcVowel ? styles.vowelChipActive : ''
                        }`.trim()}
                        aria-pressed={preset.vowel === cvcVowel}
                        onClick={() => handleSelectCvcVowel(preset.vowel)}
                        lang="en"
                      >
                        -{preset.vowel}-
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.cvcSlots} aria-label="Khung ghép 3 âm">
                  <LetterTile letter={cvcOnset} state="default" ariaLabel={`Âm đầu ${cvcOnset}`} />
                  <span className={styles.plusSign} aria-hidden="true">
                    +
                  </span>
                  <LetterTile letter={cvcVowel} state="selected" ariaLabel={`Nguyên âm ${cvcVowel}`} />
                  <span className={styles.plusSign} aria-hidden="true">
                    +
                  </span>
                  <LetterTile letter={cvcCoda} state="default" ariaLabel={`Âm cuối ${cvcCoda}`} />
                </div>

                <div className={styles.cvcBankRow}>
                  <div className={styles.bankGroup}>
                    <span className={styles.sectionLabel}>Âm đầu:</span>
                    <div className={styles.tileRow}>
                      {activeCvcPreset.onsets.map((ch) => (
                        <LetterTile
                          key={ch}
                          letter={ch}
                          state={ch === cvcOnset ? 'selected' : 'default'}
                          ariaLabel={`Chọn âm đầu ${ch}`}
                          onClick={() => {
                            setCvcOnset(ch);
                            const nextWord = `${ch}${cvcVowel}${cvcCoda}`;
                            playWordText(nextWord);
                            if (wordLookup.has(nextWord)) {
                              awardPhonicsStar(`cvc_${nextWord}`);
                            }
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className={styles.bankGroup}>
                    <span className={styles.sectionLabel}>Âm cuối:</span>
                    <div className={styles.tileRow}>
                      {activeCvcPreset.codas.map((ch) => (
                        <LetterTile
                          key={ch}
                          letter={ch}
                          state={ch === cvcCoda ? 'selected' : 'default'}
                          ariaLabel={`Chọn âm cuối ${ch}`}
                          onClick={() => {
                            setCvcCoda(ch);
                            const nextWord = `${cvcOnset}${cvcVowel}${ch}`;
                            playWordText(nextWord);
                            if (wordLookup.has(nextWord)) {
                              awardPhonicsStar(`cvc_${nextWord}`);
                            }
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <aside className={styles.spotlightCard} aria-label="Từ CVC ghép được">
                <div className={styles.spotlightImgWrap}>
                  <WordImage src={cvcImgSrc} alt={cvcDisplayWord} placeholderLabel={cvcDisplayWord} />
                </div>
                <div className={styles.wordSummary}>
                  <p className={styles.wordXl} lang="en">
                    {renderColoredWord(builtCvcString)}
                  </p>
                  <p className={styles.meaningVi}>{cvcMeaningVi}</p>
                </div>
                <div className={styles.cvcActionRow}>
                  <Button
                    variant="secondary"
                    onClick={() => playWordText(`${cvcOnset} ${cvcVowel} ${cvcCoda}`, true)}
                  >
                    Đọc từng âm
                  </Button>
                  <Button variant="primary" onClick={() => playWordText(builtCvcString, false)}>
                    Đọc cả từ
                  </Button>
                </div>
              </aside>
            </div>
          ) : null}

          {pack === 'digraphs' ? (
            <div className={styles.digraphLayout} aria-label="Luyện âm ghép và nguyên âm đôi">
              <div className={styles.digraphGrid} role="group" aria-label="Chọn âm ghép">
                {DIGRAPH_ITEMS.map((item) => {
                  const isActive = item.grapheme === selectedDigraph;
                  return (
                    <button
                      key={item.grapheme}
                      type="button"
                      className={`${styles.digraphBtn} ${
                        isActive ? styles.digraphBtnActive : ''
                      }`.trim()}
                      aria-pressed={isActive}
                      onClick={() => {
                        setSelectedDigraph(item.grapheme);
                        setDigraphChoice(null);
                        playWordText(item.sampleWord);
                      }}
                      lang="en"
                    >
                      {item.grapheme}
                    </button>
                  );
                })}
              </div>

              <div className={styles.digraphDetail}>
                <div className={styles.spotlightCard}>
                  <div className={styles.digraphBanner}>
                    <span className={styles.digraphBadge} lang="en">
                      {activeDigraph.grapheme}
                    </span>
                    <span className={styles.soundBadge}>{activeDigraph.kindLabel}</span>
                  </div>
                  <div className={styles.digraphWordRow}>
                    <div className={styles.spotlightImgWrapSmall}>
                      <WordImage
                        src={digraphImgSrc}
                        alt={activeDigraph.sampleWord}
                        placeholderLabel={activeDigraph.sampleWord}
                      />
                    </div>
                    <div className={styles.wordSummaryLeft}>
                      <p className={styles.wordXl} lang="en">
                        {renderColoredWord(activeDigraph.sampleWord)}
                      </p>
                      <p className={styles.meaningVi}>
                        {digraphWordData?.vi ?? activeDigraph.sampleVi}
                      </p>
                      <div className={styles.audioRowLeft}>
                        <AudioButton
                          mode="normal"
                          state={wordAudioState}
                          onClick={() => playWordText(activeDigraph.sampleWord, false)}
                          ariaLabel={`Nghe từ ${activeDigraph.sampleWord}`}
                        />
                        <AudioButton
                          mode="slow"
                          state={slowAudioState}
                          onClick={() => playWordText(activeDigraph.sampleWord, true)}
                          ariaLabel={`Nghe chậm từ ${activeDigraph.sampleWord}`}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className={styles.miniQuizBox}>
                  <p className={styles.sectionLabel}>
                    Chạm vào từ có âm <strong lang="en">“{activeDigraph.grapheme}”</strong>:
                  </p>
                  <div className={styles.quizChipRow}>
                    {activeDigraph.quizOptions.map((opt) => {
                      const isPicked = digraphChoice === opt;
                      const isRight = isPicked && opt === activeDigraph.answerWord;
                      const isWrong = isPicked && opt !== activeDigraph.answerWord;
                      return (
                        <button
                          key={opt}
                          type="button"
                          className={`${styles.wordChoiceBtn} ${
                            isRight ? styles.choiceCorrect : isWrong ? styles.choiceWrong : ''
                          }`.trim()}
                          onClick={() => {
                            setDigraphChoice(opt);
                            playWordText(opt);
                            if (opt === activeDigraph.answerWord) {
                              awardPhonicsStar(`digraph_${activeDigraph.grapheme}`);
                            }
                          }}
                          lang="en"
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {digraphStatus === 'correct' ? (
                    <FeedbackToast variant="correct" message={`Đúng rồi! "${activeDigraph.answerWord}" có âm ${activeDigraph.grapheme}!`} />
                  ) : null}
                  {digraphStatus === 'wrong' ? (
                    <FeedbackToast variant="try-again" message="Thử lại nhé! Nghe kỹ âm ghép nha." />
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {pack === 'rhyme' ? (
            <div className={styles.rhymeLayout} aria-label="Ghép vần và đếm âm tiết">
              <article className={styles.rhymeCard}>
                <div className={styles.rhymeHeader}>
                  <h2 className={styles.cardHeading}>Tìm từ cùng vần ({activeRhyme.family})</h2>
                  <Button
                    variant="secondary"
                    size="compact"
                    onClick={() => {
                      setRhymeIdx((prev) => prev + 1);
                      setRhymeChoice(null);
                    }}
                  >
                    Đổi vần khác
                  </Button>
                </div>

                <div className={styles.rhymeTargetRow}>
                  <div className={styles.spotlightImgWrapSmall}>
                    <WordImage
                      src={rhymeWordData ? getWordImageSrc(rhymeWordData) : `/img/words/${activeRhyme.target}.webp`}
                      alt={activeRhyme.target}
                      placeholderLabel={activeRhyme.target}
                    />
                  </div>
                  <div>
                    <p className={styles.wordXl} lang="en">
                      {renderColoredWord(activeRhyme.target)}
                    </p>
                    <p className={styles.meaningVi}>Từ nào cùng vần với “{activeRhyme.target}”?</p>
                  </div>
                  <AudioButton
                    mode="normal"
                    state={wordAudioState}
                    onClick={() => playWordText(activeRhyme.target, false)}
                    ariaLabel={`Nghe từ ${activeRhyme.target}`}
                  />
                </div>

                <div className={styles.quizChipRow}>
                  {activeRhyme.options.map((opt) => {
                    const isPicked = rhymeChoice === opt;
                    const isRight = isPicked && opt === activeRhyme.answer;
                    const isWrong = isPicked && opt !== activeRhyme.answer;
                    return (
                      <button
                        key={opt}
                        type="button"
                        className={`${styles.wordChoiceBtn} ${
                          isRight ? styles.choiceCorrect : isWrong ? styles.choiceWrong : ''
                        }`.trim()}
                        onClick={() => {
                          setRhymeChoice(opt);
                          playWordText(opt);
                          if (opt === activeRhyme.answer) {
                            awardPhonicsStar(`rhyme_${activeRhyme.family}`);
                          }
                        }}
                        lang="en"
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {rhymeStatus === 'correct' ? (
                  <FeedbackToast variant="correct" message={`Great job! ${activeRhyme.target} – ${activeRhyme.answer} cùng vần!`} />
                ) : null}
                {rhymeStatus === 'wrong' ? (
                  <FeedbackToast variant="try-again" message="Chưa cùng vần rồi, bé thử từ khác nhé!" />
                ) : null}
              </article>

              <article className={styles.rhymeCard}>
                <div className={styles.rhymeHeader}>
                  <h2 className={styles.cardHeading}>Đếm số nhịp (âm tiết)</h2>
                  <Button
                    variant="secondary"
                    size="compact"
                    onClick={() => {
                      setSyllableIdx((prev) => prev + 1);
                      setSyllableGuess(null);
                    }}
                  >
                    Từ tiếp theo
                  </Button>
                </div>

                <div className={styles.rhymeTargetRow}>
                  <SyllableClapSvg className={styles.clapIcon} />
                  <div>
                    <p className={styles.wordXl} lang="en">
                      {syllableParts.join(' · ')}
                    </p>
                    <p className={styles.meaningVi}>
                      {syllableWord?.vi ?? 'Vỗ tay đếm xem có mấy tiếng nhé'}
                    </p>
                  </div>
                  <AudioButton
                    mode="slow"
                    state={slowAudioState}
                    onClick={() => playWordText(syllableWord?.word ?? syllableParts.join(''), true)}
                    ariaLabel="Nghe chậm để đếm âm tiết"
                  />
                </div>

                <div className={styles.quizChipRow} role="group" aria-label="Chọn số âm tiết">
                  {[1, 2, 3].map((count) => {
                    const isPicked = syllableGuess === count;
                    const isRight = isPicked && count === syllableCount;
                    const isWrong = isPicked && count !== syllableCount;
                    return (
                      <button
                        key={count}
                        type="button"
                        className={`${styles.countBtn} ${
                          isRight ? styles.choiceCorrect : isWrong ? styles.choiceWrong : ''
                        }`.trim()}
                        onClick={() => {
                          setSyllableGuess(count);
                          if (count === syllableCount) {
                            awardPhonicsStar(`syllable_${syllableWordId}`);
                          }
                        }}
                      >
                        {count} tiếng
                      </button>
                    );
                  })}
                </div>

                {syllableStatus === 'correct' ? (
                  <FeedbackToast variant="correct" message={`Chính xác! Từ này có ${syllableCount} tiếng!`} />
                ) : null}
                {syllableStatus === 'wrong' ? (
                  <FeedbackToast variant="try-again" message="Nghe lại nhịp vỗ tay rồi chọn lại nhé!" />
                ) : null}
              </article>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
