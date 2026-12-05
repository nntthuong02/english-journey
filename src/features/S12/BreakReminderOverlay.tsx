import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ClockBadgeSvg, LookFarSvg, StretchHandsSvg, WaterCupSvg } from '../../assets/placeholder';
import { useProfileStore } from '../../app/profileStore';
import { player } from '../../audio';
import { AudioButton, Button, Mascot, type AudioButtonState } from '../../components';
import styles from './BreakReminderOverlay.module.css';

export interface BreakReminderOverlayProps {
  elapsedMinutes?: number;
  onDismiss?: () => void;
}

export function BreakReminderOverlay({ elapsedMinutes, onDismiss }: BreakReminderOverlayProps) {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const activeProfile = useProfileStore((s) => s.activeProfile);

  const [audioState, setAudioState] = useState<AudioButtonState>('idle');
  const limitMin = activeProfile?.settings.dailyLimitMin ?? 20;
  const shownMinutes = elapsedMinutes ?? limitMin;

  const handleClose = () => {
    player.stop();
    if (onDismiss) {
      onDismiss();
      return;
    }
    const nextParams = new URLSearchParams(search);
    nextParams.delete('overlay');
    const nextSearch = nextParams.toString();
    navigate(nextSearch ? `${pathname}?${nextSearch}` : pathname, { replace: true });
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      player.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search]);

  const handleAudioGuide = () => {
    if (audioState === 'playing') {
      player.stop();
      setAudioState('idle');
      return;
    }

    setAudioState('playing');
    void player
      .play('s12_break_guide', {
        kind: 'vi',
        lang: 'vi-VN',
        text: `Bé đã học đủ ${limitMin} phút rồi! Mình đứng dậy uống một ngụm nước, nhìn ra xa và vươn vai nghỉ ngơi nhé.`,
        onEnd: () => setAudioState('idle'),
        onError: () => setAudioState('idle'),
      })
      .then((res) => {
        if (!res.ok) setAudioState('idle');
      });
  };

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-labelledby="s12-heading">
      <div className={styles.modalCard}>
        <div className={styles.topRow}>
          <div className={styles.timePill}>
            <ClockBadgeSvg className={styles.clockIcon} />
            <span>Đã học {shownMinutes} phút</span>
          </div>
          <AudioButton
            mode="normal"
            state={audioState}
            onClick={handleAudioGuide}
            ariaLabel="Nghe lời nhắc nghỉ ngơi"
          />
        </div>

        <div className={styles.heroRow}>
          <Mascot pose="sleep" size="lg" className={styles.mascot} />
          <div className={styles.heroText}>
            <h1 id="s12-heading" className={styles.title} lang="en">
              Time for a break!
            </h1>
            <p className={styles.subtitle}>
              Giờ nghỉ ngơi rồi! Bé hãy đứng dậy thư giãn mắt và cơ thể vài phút nhé.
            </p>
          </div>
        </div>

        <ul className={styles.tipsGrid} aria-label="Gợi ý nghỉ ngơi">
          <li className={styles.tipCard}>
            <WaterCupSvg className={styles.tipIcon} />
            <span className={styles.tipLabel}>Uống một ngụm nước</span>
          </li>
          <li className={styles.tipCard}>
            <LookFarSvg className={styles.tipIcon} />
            <span className={styles.tipLabel}>Nhìn ra xa 20 giây</span>
          </li>
          <li className={styles.tipCard}>
            <StretchHandsSvg className={styles.tipIcon} />
            <span className={styles.tipLabel}>Vươn vai nhẹ nhàng</span>
          </li>
        </ul>

        <div className={styles.actionsRow}>
          <Button variant="primary" onClick={handleClose}>
            Đã nghỉ xong, học tiếp
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              player.stop();
              onDismiss?.();
              navigate('/map');
            }}
          >
            Về bản đồ
          </Button>
        </div>

        <button
          type="button"
          className={styles.parentLink}
          onClick={() => {
            player.stop();
            onDismiss?.();
            navigate('/parent/gate');
          }}
        >
          Phụ huynh chỉnh thời gian học
        </button>
      </div>
    </div>
  );
}
