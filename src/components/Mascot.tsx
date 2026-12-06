import { assetUrl } from '../app/assets';
import styles from './Mascot.module.css';

export type MascotPose = 'hello' | 'cheer' | 'hint' | 'sad-soft' | 'sleep';
export type MascotSize = 'sm' | 'md' | 'lg';

export interface MascotProps {
  pose?: MascotPose;
  size?: MascotSize;
  speech?: string;
  alt?: string;
  className?: string;
}

const POSE_ASSETS: Record<MascotPose, { src: string; alt: string }> = {
  hello: { src: '/img/mascot/turtle_hat.png', alt: 'Rùa con chào bạn' },
  cheer: { src: '/img/mascot/cheer.png', alt: 'Rùa con cổ vũ' },
  hint: { src: '/img/mascot/hint.png', alt: 'Rùa con gợi ý' },
  'sad-soft': { src: '/img/mascot/sad_soft.png', alt: 'Rùa con động viên thử lại' },
  sleep: { src: '/img/mascot/sleep.png', alt: 'Rùa con đang nghỉ ngơi' },
};

export function Mascot({ pose = 'hello', size = 'md', speech, alt, className }: MascotProps) {
  const asset = POSE_ASSETS[pose];

  return (
    <figure className={`${styles.wrap} ${styles[size]} ${className ?? ''}`.trim()}>
      {speech ? <figcaption className={styles.speech}>{speech}</figcaption> : null}
      <img src={assetUrl(asset.src)} alt={alt ?? asset.alt} className={styles.img} />
    </figure>
  );
}
