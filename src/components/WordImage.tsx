import { useEffect, useState, type ReactNode } from 'react';
import { assetUrl } from '../app/assets';
import styles from './WordImage.module.css';

export interface WordImageProps {
  src?: string | null;
  alt: string;
  placeholderLabel?: string;
  fallbackVisual?: ReactNode;
  className?: string;
}

/**
 * Renders a word or island image with a neat, non-broken placeholder box
 * when no image asset is available yet.
 */
export function WordImage({
  src,
  alt,
  placeholderLabel,
  fallbackVisual,
  className,
}: WordImageProps) {
  const normalizedSrc = src?.trim() ? assetUrl(src) : null;
  const [prevSrc, setPrevSrc] = useState<string | null>(normalizedSrc);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (normalizedSrc !== prevSrc) {
    setPrevSrc(normalizedSrc);
    setFailedSrc(null);
  }

  useEffect(() => {
    const handleOnline = () => setFailedSrc(null);
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  const hasError = normalizedSrc !== null && failedSrc === normalizedSrc;
  const showImage = normalizedSrc !== null && !hasError;

  if (!showImage) {
    if (fallbackVisual) {
      return (
        <div
          className={`${styles.placeholder} ${className ?? ''}`.trim()}
          role="img"
          aria-label={alt}
        >
          {fallbackVisual}
        </div>
      );
    }
    const label = (placeholderLabel ?? alt).trim();
    return (
      <div
        className={`${styles.placeholder} ${className ?? ''}`.trim()}
        role="img"
        aria-label={alt}
      >
        <svg
          className={styles.placeholderIcon}
          viewBox="0 0 48 48"
          aria-hidden="true"
          focusable="false"
        >
          <rect
            x="6"
            y="10"
            width="36"
            height="28"
            rx="6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <circle cx="17" cy="20" r="3.5" fill="currentColor" />
          <path
            d="M11 33l9-9 6 6 5-4 6 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {label ? <span className={styles.placeholderText}>{label}</span> : null}
      </div>
    );
  }

  return (
    <img
      src={normalizedSrc}
      alt={alt}
      className={`${styles.image} ${className ?? ''}`.trim()}
      loading="lazy"
      decoding="async"
      onError={() => setFailedSrc(normalizedSrc)}
    />
  );
}
