import type { ReactNode } from 'react';
import { assetUrl } from '../../app/assets';
import { AudioButton, CloudSyncBadge, ProgressBar, type AudioButtonState } from '../../components';
import styles from './LessonHeader.module.css';

export interface LessonHeaderProps {
  title: string;
  subtitle?: string;
  progressValue: number;
  progressMax: number;
  progressLabel?: string;
  audioState?: AudioButtonState;
  onBack: () => void;
  onAudioGuide: () => void;
  backAriaLabel?: string;
  extraRight?: ReactNode;
}

/**
 * Shared subpage header for learning screens S03–S07 matching DS03 layout:
 * Back arrow button, title + Vietnamese subtitle, progress bar, and audio guide button.
 */
export function LessonHeader({
  title,
  subtitle,
  progressValue,
  progressMax,
  progressLabel = 'Tiến độ bài học',
  audioState = 'idle',
  onBack,
  onAudioGuide,
  backAriaLabel = 'Quay lại',
  extraRight,
}: LessonHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button
          type="button"
          className={styles.backBtn}
          onClick={onBack}
          aria-label={backAriaLabel}
        >
          <img
            src={assetUrl('/img/ui/arrow_right.png')}
            alt=""
            className={styles.backIcon}
            aria-hidden="true"
          />
          <span className={styles.backLabel} aria-hidden="true">
            Quay lại
          </span>
        </button>

        <div className={styles.titleBlock}>
          <h1 className={styles.title} lang="en">
            {title}
          </h1>
          {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
        </div>
      </div>

      <div className={styles.right}>
        {extraRight}
        <CloudSyncBadge compact />
        <div className={styles.progressWrap}>
          <ProgressBar value={progressValue} max={progressMax} label={progressLabel} />
        </div>
        <AudioButton
          mode="normal"
          state={audioState}
          onClick={onAudioGuide}
          ariaLabel="Nghe hướng dẫn"
          label="Hướng dẫn"
        />
      </div>
    </header>
  );
}
