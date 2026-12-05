import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getWordImageSrc } from '../../app/learningProgress';
import { IoeQ9PictureSvg, IoeReadingSvg } from '../../assets/placeholder';
import { player } from '../../audio';
import {
  AudioButton,
  LetterTile,
  PictureCard,
  WordImage,
  type AudioButtonState,
  type LetterTileState,
  type PictureCardState,
} from '../../components';
import { loadAllWords } from '../../content';
import {
  isStaticIoeQuestion,
  type IoeAnswerInput,
  type IoeExercise,
  type IoeQ2Question,
  type IoeQ3Question,
  type IoeQ4Question,
  type IoeQ8Question,
  type IoeStaticQuestionWrapper,
} from '../../ioe';
import { createRng } from '../../practice/random';
import {
  extractWordSlugFromAssetPath,
  getQuestionPromptVi,
  IOE_TYPE_MAP,
  parseQ5Tokens,
  resolveStaticAssetPath,
} from './ioeHelpers';
import styles from './IoeQuestionView.module.css';

export type IoeQuestionFeedbackMode = 'none' | 'correct' | 'wrong';

export interface IoeQuestionViewProps {
  question: IoeExercise;
  value?: IoeAnswerInput;
  onChange: (answer: IoeAnswerInput) => void;
  feedback?: IoeQuestionFeedbackMode;
  wrongSlotIndices?: readonly number[];
  showWordLabelsOnQ1?: boolean;
  voiceRate?: 0.85 | 0.6;
  compact?: boolean;
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

function highlightBlank(stem: string): { before: string; hasBlank: boolean; after: string } {
  const idx = stem.indexOf('___');
  if (idx < 0) {
    return { before: stem, hasBlank: false, after: '' };
  }
  return {
    before: stem.slice(0, idx),
    hasBlank: true,
    after: stem.slice(idx + 3),
  };
}

interface BoardCoords {
  width: number;
  height: number;
  leftAnchors: Record<string, { x: number; y: number }>;
  rightAnchors: Record<string, { x: number; y: number }>;
}

function Q8MatchBoard({
  question,
  value,
  onChange,
  feedback,
  voiceRate = 0.85,
}: {
  question: IoeQ8Question;
  value?: IoeAnswerInput;
  onChange: (answer: IoeAnswerInput) => void;
  feedback: IoeQuestionFeedbackMode;
  voiceRate?: 0.85 | 0.6;
}) {
  const connections: Record<string, string> =
    typeof value === 'object' && value !== null && !Array.isArray(value)
      ? { ...(value as Record<string, string>) }
      : {};

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [coords, setCoords] = useState<BoardCoords | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const leftRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const rightRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const measure = useCallback(() => {
    const boardEl = boardRef.current;
    if (!boardEl) return;
    const br = boardEl.getBoundingClientRect();
    if (br.width === 0 || br.height === 0) return;

    const leftAnchors: Record<string, { x: number; y: number }> = {};
    for (const item of question.leftItems) {
      const el = leftRefs.current[item.pairId];
      if (el) {
        const r = el.getBoundingClientRect();
        leftAnchors[item.pairId] = {
          x: r.right - br.left,
          y: r.top + r.height / 2 - br.top,
        };
      }
    }

    const rightAnchors: Record<string, { x: number; y: number }> = {};
    for (const item of question.rightItems) {
      const el = rightRefs.current[item.pairId];
      if (el) {
        const r = el.getBoundingClientRect();
        rightAnchors[item.pairId] = {
          x: r.left - br.left,
          y: r.top + r.height / 2 - br.top,
        };
      }
    }

    setCoords({ width: br.width, height: br.height, leftAnchors, rightAnchors });
  }, [question]);

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  useEffect(() => {
    setSelectedLeft(null);
  }, [question.id]);

  const handleLeftClick = (pairId: string, label: string, audioPath: string) => {
    void player.play(audioPath, { kind: 'word', lang: 'en-US', rate: voiceRate, text: label });
    setSelectedLeft((prev) => (prev === pairId ? null : pairId));
  };

  const handleRightClick = (rightPairId: string) => {
    if (!selectedLeft) return;
    const next: Record<string, string> = { ...connections };
    for (const [k, v] of Object.entries(next)) {
      if (v === rightPairId) {
        delete next[k];
      }
    }
    next[selectedLeft] = rightPairId;
    setSelectedLeft(null);
    onChange(next);
  };

  const svgW = coords?.width ?? 600;
  const svgH = coords?.height ?? 260;

  return (
    <div ref={boardRef} className={styles.q8Board}>
      <svg
        className={styles.q8Overlay}
        viewBox={`0 0 ${svgW} ${svgH}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        {Object.entries(connections).map(([leftId, rightId]) => {
          const lIdx = question.leftItems.findIndex((i) => i.pairId === leftId);
          const rIdx = question.rightItems.findIndex((i) => i.pairId === rightId);
          if (lIdx < 0 || rIdx < 0) return null;
          const p1 = coords?.leftAnchors[leftId] ?? {
            x: svgW * 0.36,
            y: ((lIdx + 0.5) / question.leftItems.length) * svgH,
          };
          const p2 = coords?.rightAnchors[rightId] ?? {
            x: svgW * 0.64,
            y: ((rIdx + 0.5) / question.rightItems.length) * svgH,
          };
          const isCorrectLine = feedback === 'correct' || (feedback === 'wrong' && leftId === rightId);
          const isWrongLine = feedback === 'wrong' && leftId !== rightId;
          const strokeClass = isCorrectLine
            ? styles.lineCorrect
            : isWrongLine
              ? styles.lineWrong
              : styles.linePending;

          return (
            <g key={`${leftId}-${rightId}`} className={strokeClass}>
              <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} className={styles.lineStroke} />
              <circle cx={p1.x} cy={p1.y} r="7" className={styles.lineDot} />
              <circle cx={p2.x} cy={p2.y} r="7" className={styles.lineDot} />
            </g>
          );
        })}
      </svg>

      <div className={styles.q8Col} role="group" aria-label="Cột từ tiếng Anh">
        {question.leftItems.map((item) => {
          const isSelected = selectedLeft === item.pairId;
          const mapped = connections[item.pairId];
          const isCorrect =
            feedback === 'correct' || (feedback === 'wrong' && mapped === item.pairId);
          const isWrong = feedback === 'wrong' && Boolean(mapped) && mapped !== item.pairId;

          return (
            <button
              key={item.pairId}
              ref={(el) => {
                leftRefs.current[item.pairId] = el;
              }}
              type="button"
              className={`${styles.q8WordBtn} ${isSelected ? styles.q8Selected : ''} ${mapped ? styles.q8Connected : ''} ${isCorrect ? styles.q8Correct : ''} ${isWrong ? styles.q8Wrong : ''}`.trim()}
              onClick={() => handleLeftClick(item.pairId, item.label, item.audio.normal)}
              aria-pressed={isSelected || Boolean(mapped)}
              lang="en"
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className={styles.q8Spacer} aria-hidden="true" />

      <div className={styles.q8Col} role="group" aria-label="Cột tranh minh hoạ">
        {question.rightItems.map((item) => {
          const pairedLeft = Object.entries(connections).find(([, r]) => r === item.pairId)?.[0];
          const isCorrect =
            feedback === 'correct' || (feedback === 'wrong' && pairedLeft === item.pairId);
          const isWrong = feedback === 'wrong' && Boolean(pairedLeft) && pairedLeft !== item.pairId;
          const imgSrc = getWordImageSrc({ id: item.wordId, image: item.image });

          return (
            <button
              key={item.pairId}
              ref={(el) => {
                rightRefs.current[item.pairId] = el;
              }}
              type="button"
              className={`${styles.q8PicBtn} ${pairedLeft ? styles.q8Connected : ''} ${isCorrect ? styles.q8Correct : ''} ${isWrong ? styles.q8Wrong : ''}`.trim()}
              onClick={() => handleRightClick(item.pairId)}
              aria-label={`Tranh ${item.alt}`}
            >
              <WordImage src={imgSrc} alt={item.alt} placeholderLabel={item.alt} className={styles.q8Img} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function LetterQuestionSection({
  question,
  value,
  onChange,
  feedback,
  wrongSlotIndices,
  voiceRate = 0.85,
}: {
  question: IoeQ2Question | IoeQ3Question | IoeQ4Question;
  value?: IoeAnswerInput;
  onChange: (answer: IoeAnswerInput) => void;
  feedback: IoeQuestionFeedbackMode;
  wrongSlotIndices: readonly number[];
  voiceRate?: 0.85 | 0.6;
}) {
  const [normalState, setNormalState] = useState<AudioButtonState>('idle');
  const [slowState, setSlowState] = useState<AudioButtonState>('idle');

  const expectedCount = question.expectedLetters.length;
  const currentLetters: string[] = Array.isArray(value)
    ? value.slice(0, expectedCount)
    : typeof value === 'string'
      ? [...value].slice(0, expectedCount)
      : [];

  const [pickedTileIndices, setPickedTileIndices] = useState<number[]>([]);

  useEffect(() => {
    setPickedTileIndices([]);
  }, [question.id]);

  const choices = question.type === 'Q4' ? question.tiles : question.choices;
  const slots = question.type === 'Q3' ? question.mask.slots : question.slots;
  const hiddenSlotIndexes = slots
    .map((s, idx) => (s.isHidden ? idx : -1))
    .filter((idx) => idx >= 0);

  const imgSrc = getWordImageSrc({ id: question.wordId, image: question.image });

  const playWord = (rate: 0.85 | 0.6) => {
    const setter = rate === 0.6 ? setSlowState : setNormalState;
    const audioPath = rate === 0.6 ? question.audio.slow : question.audio.normal;
    setter('playing');
    void player
      .play(audioPath, {
        kind: 'word',
        lang: 'en-US',
        rate,
        text: question.word,
        onEnd: () => setter('idle'),
        onError: () => setter('idle'),
      })
      .then((res) => {
        if (!res.ok) setter('idle');
      });
  };

  const handleTilePick = (tileIdx: number, char: string) => {
    if (question.type === 'Q4' && pickedTileIndices.includes(tileIdx)) {
      return;
    }
    if (currentLetters.length >= expectedCount) {
      return;
    }
    const next = [...currentLetters, char];
    if (question.type === 'Q4') {
      setPickedTileIndices((prev) => [...prev, tileIdx]);
    }
    onChange(next);
  };

  const handleClearLast = () => {
    if (currentLetters.length === 0) return;
    if (question.type === 'Q4') {
      setPickedTileIndices((prev) => prev.slice(0, -1));
    }
    onChange(currentLetters.slice(0, -1));
  };

  const handleClearAll = () => {
    setPickedTileIndices([]);
    onChange([]);
  };

  return (
    <div className={styles.letterLayout}>
      <div className={styles.visualCol}>
        <div className={styles.wordImgFrame}>
          <WordImage
            src={imgSrc}
            alt={question.word}
            placeholderLabel={question.vi}
            className={styles.wordImgInner}
          />
        </div>
        <div className={styles.audioRow}>
          <AudioButton
            mode="normal"
            state={normalState}
            onClick={() => playWord(voiceRate)}
            ariaLabel={`Nghe từ ${question.word}`}
          />
          <AudioButton
            mode="slow"
            state={slowState}
            onClick={() => playWord(0.6)}
            ariaLabel={`Nghe chậm từ ${question.word}`}
          />
        </div>
      </div>

      <div className={styles.spellingCol}>
        <div className={styles.slotsRow} role="group" aria-label="Các ô chữ cái">
          {slots.map((slot, slotIdx) => {
            if (!slot.isHidden) {
              return (
                <LetterTile
                  key={slotIdx}
                  letter={slot.char}
                  state="disabled"
                  className={styles.fixedTile}
                  ariaLabel={`Chữ có sẵn ${slot.char}`}
                />
              );
            }
            const hiddenPos = hiddenSlotIndexes.indexOf(slotIdx);
            const filledChar = currentLetters[hiddenPos] ?? '';
            let tileState: LetterTileState = filledChar ? 'selected' : 'hidden-slot';
            if (feedback === 'correct') {
              tileState = 'correct';
            } else if (feedback === 'wrong') {
              tileState = wrongSlotIndices.includes(hiddenPos) ? 'wrong' : filledChar ? 'correct' : 'wrong';
            }
            return (
              <LetterTile
                key={slotIdx}
                letter={filledChar}
                state={tileState}
                onClick={filledChar ? handleClearLast : undefined}
                ariaLabel={filledChar ? `Ô đã điền ${filledChar}` : `Ô trống ${hiddenPos + 1}`}
              />
            );
          })}
        </div>

        <div className={styles.tilesBank} role="group" aria-label="Bảng chọn chữ cái">
          {choices.map((tile, idx) => {
            const isUsed = question.type === 'Q4' && pickedTileIndices.includes(idx);
            return (
              <LetterTile
                key={tile.id}
                letter={tile.char}
                state={isUsed ? 'disabled' : 'default'}
                onClick={() => handleTilePick(idx, tile.char)}
              />
            );
          })}
        </div>

        <div className={styles.tileControls}>
          <button
            type="button"
            className={styles.miniActionBtn}
            onClick={handleClearLast}
            disabled={currentLetters.length === 0}
          >
            Xoá 1 chữ
          </button>
          <button
            type="button"
            className={styles.miniActionBtn}
            onClick={handleClearAll}
            disabled={currentLetters.length === 0}
          >
            Làm lại ô chữ
          </button>
        </div>
      </div>
    </div>
  );
}

function Q5WordOrderSection({
  question,
  value,
  onChange,
  feedback,
  wrongSlotIndices,
  voiceRate = 0.85,
}: {
  question: IoeStaticQuestionWrapper;
  value?: IoeAnswerInput;
  onChange: (answer: IoeAnswerInput) => void;
  feedback: IoeQuestionFeedbackMode;
  wrongSlotIndices: readonly number[];
  voiceRate?: 0.85 | 0.6;
}) {
  const bankTokens = useMemo(() => {
    const raw = parseQ5Tokens(question.stem);
    const shuffled = createRng(`q5_bank_${question.id}`).shuffle(
      raw.map((word, idx) => ({ id: `${question.id}_tok_${idx}`, word })),
    );
    const expectedSentence = (question.options[question.answer] ?? '').toLowerCase();
    const joined = shuffled
      .map((item) => item.word)
      .join(' ')
      .replace(/\s+([?!.,])/g, '$1')
      .toLowerCase();
    if (shuffled.length >= 2 && joined === expectedSentence) {
      const tmp = shuffled[0];
      shuffled[0] = shuffled[1];
      shuffled[1] = tmp;
    }
    return shuffled;
  }, [question.answer, question.id, question.options, question.stem]);

  const placedWords: string[] = useMemo(
    () => (Array.isArray(value) ? value.map(String) : []),
    [value],
  );
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [audioState, setAudioState] = useState<AudioButtonState>('idle');

  // Keep pickedIndices synchronized when parent resets/sets value programmatically
  useEffect(() => {
    if (placedWords.length === 0) {
      setPickedIndices([]);
      return;
    }
    const used = new Set<number>();
    const nextIndices: number[] = [];
    for (const w of placedWords) {
      const idx = bankTokens.findIndex((item, i) => !used.has(i) && item.word === w);
      if (idx >= 0) {
        used.add(idx);
        nextIndices.push(idx);
      }
    }
    setPickedIndices(nextIndices);
  }, [bankTokens, placedWords]);

  const handlePickToken = (bankIdx: number) => {
    if (pickedIndices.includes(bankIdx)) return;
    const nextIndices = [...pickedIndices, bankIdx];
    setPickedIndices(nextIndices);
    onChange(nextIndices.map((idx) => bankTokens[idx].word));
  };

  const handleRemovePlaced = (placedPos: number) => {
    const nextIndices = pickedIndices.filter((_, idx) => idx !== placedPos);
    setPickedIndices(nextIndices);
    onChange(nextIndices.map((idx) => bankTokens[idx].word));
  };

  const handleUndo = () => {
    if (pickedIndices.length === 0) return;
    const nextIndices = pickedIndices.slice(0, -1);
    setPickedIndices(nextIndices);
    onChange(nextIndices.map((idx) => bankTokens[idx].word));
  };

  const handleReset = () => {
    setPickedIndices([]);
    onChange([]);
  };

  const handlePlaySentence = () => {
    const text =
      feedback === 'correct'
        ? question.options[question.answer] ?? placedWords.join(' ')
        : placedWords.join(' ').replace(/\s+([?!.,])/g, '$1');
    if (!text.trim()) return;
    setAudioState('playing');
    void player
      .play(`q5_${question.id}`, {
        kind: 'sentence',
        lang: 'en-US',
        rate: voiceRate,
        text,
        onEnd: () => setAudioState('idle'),
        onError: () => setAudioState('idle'),
      })
      .then((res) => {
        if (!res.ok) setAudioState('idle');
      });
  };

  return (
    <div className={styles.q5Builder}>
      <div className={styles.q5AnswerTray} role="group" aria-label="Câu bé đang xếp">
        {placedWords.length === 0 ? (
          <span className={styles.q5Placeholder}>Chạm từng từ bên dưới để xếp thành câu đúng...</span>
        ) : (
          placedWords.map((word, idx) => {
            const isWrong = feedback === 'wrong' && wrongSlotIndices.includes(idx);
            const isCorrect =
              feedback === 'correct' || (feedback === 'wrong' && !wrongSlotIndices.includes(idx));
            return (
              <button
                key={`placed-${idx}-${word}`}
                type="button"
                className={`${styles.q5PlacedChip} ${isCorrect ? styles.q5ChipCorrect : ''} ${isWrong ? styles.q5ChipWrong : ''}`.trim()}
                onClick={() => handleRemovePlaced(idx)}
                aria-label={`Bỏ từ ${word} khỏi vị trí ${idx + 1}`}
                lang="en"
              >
                {word}
              </button>
            );
          })
        )}
      </div>

      <div className={styles.q5TokensBox} role="group" aria-label="Chạm từng từ để xếp câu">
        {bankTokens.map((tok, idx) => {
          const isUsed = pickedIndices.includes(idx);
          return (
            <button
              key={tok.id}
              type="button"
              disabled={isUsed}
              className={`${styles.wordTokenChipBtn} ${isUsed ? styles.wordTokenUsed : ''}`.trim()}
              onClick={() => handlePickToken(idx)}
              lang="en"
            >
              {tok.word}
            </button>
          );
        })}
      </div>

      <div className={styles.q5ControlsRow}>
        <button
          type="button"
          className={styles.miniActionBtn}
          onClick={handleUndo}
          disabled={placedWords.length === 0}
        >
          Xoá 1 từ
        </button>
        <button
          type="button"
          className={styles.miniActionBtn}
          onClick={handleReset}
          disabled={placedWords.length === 0}
        >
          Xếp lại
        </button>
        {feedback === 'correct' ? (
          <AudioButton
            mode={voiceRate === 0.6 ? 'slow' : 'normal'}
            state={audioState}
            onClick={handlePlaySentence}
            ariaLabel="Nghe câu đúng"
          />
        ) : null}
      </div>
    </div>
  );
}

export function IoeQuestionView({
  question,
  value,
  onChange,
  feedback = 'none',
  wrongSlotIndices = [],
  showWordLabelsOnQ1 = false,
  voiceRate = 0.85,
  compact = false,
}: IoeQuestionViewProps) {
  const [q1NormalState, setQ1NormalState] = useState<AudioButtonState>('idle');
  const [q1SlowState, setQ1SlowState] = useState<AudioButtonState>('idle');

  const allWords = useMemo(() => loadAllWords(), []);
  const wordBySlug = useMemo(() => {
    const map = new Map<string, string>();
    for (const w of allWords) {
      map.set(w.id.toLowerCase(), w.vi);
      if (w.image.file) {
        map.set(w.image.file.toLowerCase(), w.vi);
      }
      map.set(w.word.toLowerCase(), w.vi);
    }
    return map;
  }, [allWords]);

  const meta = IOE_TYPE_MAP[question.type];
  const promptVi = getQuestionPromptVi(question);

  if (question.type === 'Q1' && !isStaticIoeQuestion(question)) {
    const selectedIdx = typeof value === 'number' ? value : -1;
    const playQ1 = (rate: 0.85 | 0.6) => {
      const setter = rate === 0.6 ? setQ1SlowState : setQ1NormalState;
      const src = rate === 0.6 ? question.audio.slow : question.audio.normal;
      setter('playing');
      void player
        .play(src, {
          kind: 'word',
          lang: 'en-US',
          rate,
          text: question.word,
          onEnd: () => setter('idle'),
          onError: () => setter('idle'),
        })
        .then((res) => {
          if (!res.ok) setter('idle');
        });
    };

    return (
      <div className={`${styles.wrap} ${compact ? styles.compact : ''}`.trim()}>
        <div className={styles.stemHeader}>
          <span className={styles.typePill}>{question.type}</span>
          <div className={styles.stemTexts}>
            <p className={styles.stemEn} lang="en">
              {question.stem}
            </p>
            <p className={styles.stemVi}>{promptVi}</p>
          </div>
          <div className={styles.audioRow}>
            <AudioButton
              mode="normal"
              state={q1NormalState}
              onClick={() => playQ1(voiceRate)}
              ariaLabel="Nghe từ cần chọn"
            />
            <AudioButton
              mode="slow"
              state={q1SlowState}
              onClick={() => playQ1(0.6)}
              ariaLabel="Nghe chậm"
            />
          </div>
        </div>

        <div className={styles.pictureGrid4} role="group" aria-label="4 bức tranh lựa chọn">
          {question.options.map((opt, idx) => {
            let state: PictureCardState = selectedIdx === idx ? 'selected' : 'default';
            if (feedback === 'correct' && idx === question.answerIndex) {
              state = 'correct';
            } else if (feedback === 'wrong') {
              if (selectedIdx === idx) state = 'wrong';
            }
            return (
              <PictureCard
                key={opt.wordId}
                label={opt.word}
                imageSrc={getWordImageSrc({ id: opt.wordId, image: opt.image })}
                state={state}
                showLabel={showWordLabelsOnQ1 || feedback !== 'none'}
                onClick={() => onChange(idx)}
                className={styles.ioePicCard}
              />
            );
          })}
        </div>
      </div>
    );
  }

  if (
    (question.type === 'Q2' || question.type === 'Q3' || question.type === 'Q4') &&
    !isStaticIoeQuestion(question)
  ) {
    return (
      <div className={`${styles.wrap} ${compact ? styles.compact : ''}`.trim()}>
        <div className={styles.stemHeader}>
          <span className={styles.typePill}>{question.type}</span>
          <div className={styles.stemTexts}>
            <p className={styles.stemEn} lang="en">
              {question.type === 'Q4' ? 'Unscramble the letters' : meta?.shortVi ?? question.type}
            </p>
            <p className={styles.stemVi}>{promptVi}</p>
          </div>
        </div>
        <LetterQuestionSection
          question={question}
          value={value}
          onChange={onChange}
          feedback={feedback}
          wrongSlotIndices={wrongSlotIndices}
          voiceRate={voiceRate}
        />
      </div>
    );
  }

  if (question.type === 'Q7' && !isStaticIoeQuestion(question)) {
    const selectedIdx = typeof value === 'number' ? value : -1;
    return (
      <div className={`${styles.wrap} ${compact ? styles.compact : ''}`.trim()}>
        <div className={styles.stemHeader}>
          <span className={styles.typePill}>Q7</span>
          <div className={styles.stemTexts}>
            <p className={styles.stemEn} lang="en">
              {question.stem}
            </p>
            <p className={styles.stemVi}>{promptVi}</p>
          </div>
        </div>

        <div className={styles.pictureGrid4} role="group" aria-label="Chọn từ khác loại">
          {question.options.map((opt, idx) => {
            let state: PictureCardState = selectedIdx === idx ? 'selected' : 'default';
            if (feedback === 'correct' && idx === question.answerIndex) {
              state = 'correct';
            } else if (feedback === 'wrong' && selectedIdx === idx) {
              state = 'wrong';
            }
            return (
              <PictureCard
                key={opt.wordId}
                label={opt.word}
                imageSrc={getWordImageSrc({ id: opt.wordId, image: opt.image })}
                state={state}
                showLabel
                onClick={() => onChange(idx)}
                className={styles.ioePicCard}
              />
            );
          })}
        </div>
      </div>
    );
  }

  if (question.type === 'Q8' && !isStaticIoeQuestion(question)) {
    return (
      <div className={`${styles.wrap} ${compact ? styles.compact : ''}`.trim()}>
        <div className={styles.stemHeader}>
          <span className={styles.typePill}>Q8</span>
          <div className={styles.stemTexts}>
            <p className={styles.stemEn} lang="en">
              {question.stem}
            </p>
            <p className={styles.stemVi}>{promptVi} (Chạm từ bên trái rồi chạm tranh bên phải)</p>
          </div>
        </div>
        <Q8MatchBoard
          question={question}
          value={value}
          onChange={onChange}
          feedback={feedback}
          voiceRate={voiceRate}
        />
      </div>
    );
  }

  // Static questions: Q5 (word order builder), Q6, Q9, Q10, Q11
  if (isStaticIoeQuestion(question)) {
    const selectedIdx = typeof value === 'number' ? value : -1;
    const staticImgSrc = resolveStaticAssetPath(question.image);
    const q9Slug = extractWordSlugFromAssetPath(question.image) ?? 'object';
    const q9Vi = wordBySlug.get(q9Slug) ?? '';
    const blankParts = highlightBlank(question.stem);

    return (
      <div className={`${styles.wrap} ${compact ? styles.compact : ''}`.trim()}>
        <div className={styles.stemHeader}>
          <span className={styles.typePill}>{question.type}</span>
          <div className={styles.stemTexts}>
            <p className={styles.stemEn}>{meta?.shortVi ?? question.type}</p>
            <p className={styles.stemVi}>{promptVi}</p>
          </div>
        </div>

        <div className={styles.staticBody}>
          {question.type === 'Q9' && staticImgSrc ? (
            <div className={styles.staticVisualBox}>
              <WordImage
                src={staticImgSrc}
                alt={q9Vi ? `Hình minh hoạ: ${q9Vi}` : 'Minh hoạ câu hỏi'}
                fallbackVisual={
                  <IoeQ9PictureSvg
                    wordSlug={q9Slug}
                    captionVi={q9Vi || undefined}
                    className={styles.q9FallbackSvg}
                  />
                }
                className={styles.staticImg}
              />
            </div>
          ) : null}

          {question.type === 'Q10' ? (
            <div className={styles.readingBox}>
              <IoeReadingSvg className={styles.readingSvg} />
              <p className={styles.readingText} lang="en">
                {question.stem}
              </p>
            </div>
          ) : question.type === 'Q5' ? (
            <Q5WordOrderSection
              question={question}
              value={value}
              onChange={onChange}
              feedback={feedback}
              wrongSlotIndices={wrongSlotIndices}
              voiceRate={voiceRate}
            />
          ) : (
            <div className={styles.sentencePromptCard}>
              <p className={styles.sentencePromptText} lang="en">
                {blankParts.hasBlank ? (
                  <>
                    {blankParts.before}
                    <span className={styles.inlineBlank}>___</span>
                    {blankParts.after}
                  </>
                ) : (
                  question.stem
                )}
              </p>
            </div>
          )}

          {question.type !== 'Q5' ? (
            <div className={styles.mcqGrid} role="group" aria-label="Các phương án trả lời">
              {question.options.map((opt, idx) => {
                const isSelected = selectedIdx === idx;
                const isCorrectChoice = feedback === 'correct' && idx === question.answer;
                const isWrongChoice = feedback === 'wrong' && isSelected && idx !== question.answer;

                return (
                  <button
                    key={`${question.id}-opt-${idx}`}
                    type="button"
                    className={`${styles.mcqOption} ${isSelected ? styles.mcqSelected : ''} ${isCorrectChoice ? styles.mcqCorrect : ''} ${isWrongChoice ? styles.mcqWrong : ''}`.trim()}
                    onClick={() => onChange(idx)}
                    aria-pressed={isSelected}
                  >
                    <span className={styles.choiceBadge}>{CHOICE_LETTERS[idx] ?? idx + 1}</span>
                    <span className={styles.choiceText} lang="en">
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  return null;
}
