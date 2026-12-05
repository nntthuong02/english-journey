import styles from './SubtitleKaraoke.module.css';

export type SubtitleKaraokeMode = 'full' | 'keywords' | 'hidden';

export interface SubtitleKaraokeProps {
  mode: SubtitleKaraokeMode;
  text: string;
  keywords?: string[];
  activeWordIndex?: number;
  timings?: [number, number][];
  currentTimeSec?: number;
  className?: string;
}

function resolveActiveIndex(
  activeWordIndex: number | undefined,
  timings: [number, number][] | undefined,
  currentTimeSec: number | undefined,
): number {
  if (activeWordIndex !== undefined) {
    return activeWordIndex;
  }
  if (!timings || currentTimeSec === undefined) {
    return -1;
  }
  return timings.findIndex(([start, end]) => currentTimeSec >= start && currentTimeSec <= end);
}

export function SubtitleKaraoke({
  mode,
  text,
  keywords = [],
  activeWordIndex,
  timings,
  currentTimeSec,
  className,
}: SubtitleKaraokeProps) {
  const words = text.trim() ? text.trim().split(/\s+/) : [];
  const keywordSet = new Set(keywords.map((k) => k.toLowerCase().replace(/[^a-z0-9]/g, '')));
  const currentIdx = resolveActiveIndex(activeWordIndex, timings, currentTimeSec);

  return (
    <div
      className={`${styles.box} ${styles[mode]} ${className ?? ''}`.trim()}
      aria-label={mode === 'hidden' ? 'Phụ đề đang ẩn' : text}
      lang="en"
    >
      {mode === 'hidden' ? (
        <span className={styles.hiddenHint}>• • •</span>
      ) : (
        <p className={styles.line}>
          {words.map((token, idx) => {
            const clean = token.toLowerCase().replace(/[^a-z0-9]/g, '');
            const isKeyword = keywordSet.has(clean);
            const displayToken = mode === 'keywords' && !isKeyword ? '…' : token;
            const isActive = idx === currentIdx;

            return (
              <span
                key={`${token}-${idx}`}
                className={`${styles.word} ${isActive ? styles.active : ''}`.trim()}
              >
                {displayToken}
                {idx < words.length - 1 ? ' ' : ''}
              </span>
            );
          })}
        </p>
      )}
    </div>
  );
}
