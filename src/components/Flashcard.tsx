import { useState } from 'react';
import { AudioButton, type AudioButtonState } from './AudioButton';
import { segmentPhonics } from './phonics';
import { WordImage } from './WordImage';
import styles from './Flashcard.module.css';

export type FlashcardSide = 'front' | 'back';

export interface FlashcardProps {
  word: string;
  ipa?: string;
  meaningVi?: string;
  exampleEn?: string;
  imageSrc?: string | null;
  side?: FlashcardSide;
  defaultSide?: FlashcardSide;
  onFlip?: (nextSide: FlashcardSide) => void;
  onPlayAudio?: () => void;
  audioState?: AudioButtonState;
  tapPrompt?: string;
  colorPhonics?: boolean;
  showBackImage?: boolean;
  className?: string;
}

export function Flashcard({
  word,
  ipa,
  meaningVi,
  exampleEn,
  imageSrc,
  side,
  defaultSide = 'front',
  onFlip,
  onPlayAudio,
  audioState = 'idle',
  tapPrompt = 'Tap to turn',
  colorPhonics = true,
  showBackImage = false,
  className,
}: FlashcardProps) {
  const [internalSide, setInternalSide] = useState<FlashcardSide>(defaultSide);
  const currentSide = side ?? internalSide;
  const isBack = currentSide === 'back';

  const handleToggle = () => {
    const nextSide: FlashcardSide = isBack ? 'front' : 'back';
    if (side === undefined) {
      setInternalSide(nextSide);
    }
    onFlip?.(nextSide);
  };

  const segments = segmentPhonics(word);

  return (
    <article
      className={`${styles.card} ${isBack ? styles.back : styles.front} ${className ?? ''}`.trim()}
      aria-label={`Flashcard: ${word}`}
    >
      <button
        type="button"
        className={styles.flipSurface}
        onClick={handleToggle}
        aria-pressed={isBack}
        aria-label={isBack ? `Lật về mặt trước của từ ${word}` : `Lật xem nghĩa từ ${word}`}
      >
        {!isBack ? (
          <div className={styles.frontBody}>
            <div className={styles.imageFrame}>
              <WordImage src={imageSrc} alt={word} placeholderLabel={word} />
            </div>
            <span className={styles.tapPrompt}>{tapPrompt}</span>
          </div>
        ) : (
          <div className={styles.backBody}>
            <div className={styles.wordHeading} lang="en">
              {colorPhonics
                ? segments.map((seg, idx) => (
                    <span key={`${seg.text}-${idx}`} className={styles[seg.kind]}>
                      {seg.text}
                    </span>
                  ))
                : word}
            </div>
            {ipa ? <div className={styles.ipa}>{ipa}</div> : null}
            {meaningVi ? <div className={styles.meaning}>{meaningVi}</div> : null}
            {exampleEn ? (
              <p className={styles.example} lang="en">
                {exampleEn}
              </p>
            ) : null}
            {showBackImage ? (
              <div className={styles.backImageFrame}>
                <WordImage src={imageSrc} alt={word} placeholderLabel={word} />
              </div>
            ) : null}
          </div>
        )}
      </button>

      {isBack && onPlayAudio ? (
        <div className={styles.backFooter}>
          <AudioButton
            mode="normal"
            state={audioState}
            onClick={onPlayAudio}
            ariaLabel={`Nghe phát âm từ ${word}`}
          />
        </div>
      ) : null}
    </article>
  );
}
