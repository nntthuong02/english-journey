import { useEffect, useId, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { resolveSafeParentNext, unlockParentGate } from '../../app/parentGate';
import { ParentShieldSvg } from '../../assets/placeholder';
import { player } from '../../audio';
import { AudioButton, Button, FeedbackToast, type AudioButtonState } from '../../components';
import styles from './ParentGateScreen.module.css';

interface MathChallenge {
  a: number;
  b: number;
  answer: number;
}

const CHALLENGES: readonly MathChallenge[] = [
  { a: 7, b: 6, answer: 42 },
  { a: 8, b: 4, answer: 32 },
  { a: 9, b: 3, answer: 27 },
  { a: 6, b: 8, answer: 48 },
  { a: 7, b: 5, answer: 35 },
  { a: 9, b: 6, answer: 54 },
  { a: 8, b: 7, answer: 56 },
];

function pickRandomChallengeIndex(): number {
  return Math.floor(Math.random() * CHALLENGES.length);
}

export function ParentGateScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const inputId = useId();
  const stateParam = (searchParams.get('state') ?? '').toLowerCase();
  const isForcedWrong = stateParam === 'wrong';

  const [challengeIdx, setChallengeIdx] = useState(() =>
    stateParam === 'default' || stateParam === 'wrong' ? 0 : pickRandomChallengeIndex(),
  );
  const challenge = CHALLENGES[challengeIdx];

  const [answerInput, setAnswerInput] = useState(() => (isForcedWrong ? '40' : ''));
  const [hasWrongAttempt, setHasWrongAttempt] = useState(() => isForcedWrong);
  const [audioState, setAudioState] = useState<AudioButtonState>('idle');

  useEffect(() => {
    if (isForcedWrong) {
      setChallengeIdx(0);
      setAnswerInput('40');
      setHasWrongAttempt(true);
    } else if (stateParam === 'default') {
      setChallengeIdx(0);
      setAnswerInput('');
      setHasWrongAttempt(false);
    }
  }, [isForcedWrong, stateParam]);

  useEffect(() => {
    return () => {
      player.stop();
    };
  }, []);

  const handleAudioGuide = () => {
    if (audioState === 'playing') {
      player.stop();
      setAudioState('idle');
      return;
    }

    setAudioState('playing');
    void player
      .play('s09_guide', {
        kind: 'vi',
        lang: 'vi-VN',
        text: `Đây là cổng xác nhận mở Cài đặt. Hãy nhập kết quả của phép tính ${challenge.a} nhân ${challenge.b} để mở khoá nhé.`,
        onEnd: () => setAudioState('idle'),
        onError: () => setAudioState('idle'),
      })
      .then((res) => {
        if (!res.ok) setAudioState('idle');
      });
  };

  const handleAppendDigit = (digit: string) => {
    if (hasWrongAttempt) {
      setHasWrongAttempt(false);
    }
    setAnswerInput((prev) => {
      if (prev.length >= 3) return prev;
      return prev + digit;
    });
  };

  const handleBackspace = () => {
    if (hasWrongAttempt) {
      setHasWrongAttempt(false);
    }
    setAnswerInput((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setAnswerInput('');
    setHasWrongAttempt(false);
  };

  const handleNextChallenge = () => {
    setChallengeIdx((prev) => (prev + 1) % CHALLENGES.length);
    setAnswerInput('');
    setHasWrongAttempt(false);
  };

  const handleSubmit = (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    const numeric = Number.parseInt(answerInput.trim(), 10);
    if (Number.isNaN(numeric) || numeric !== challenge.answer) {
      setHasWrongAttempt(true);
      return;
    }
    unlockParentGate();
    navigate(resolveSafeParentNext(searchParams.get('next')), { replace: true });
  };

  const keypadDigits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <section className={styles.card} aria-labelledby="s09-heading">
          <div className={styles.cardHeader}>
            <Button
              variant="secondary"
              size="compact"
              onClick={() => navigate('/map')}
              aria-label="Quay lại bản đồ phiêu lưu"
            >
              ← Bản đồ
            </Button>
            <AudioButton
              mode="normal"
              state={audioState}
              onClick={handleAudioGuide}
              ariaLabel="Nghe hướng dẫn mở Cài đặt"
              label="Hướng dẫn"
            />
          </div>

          <div className={styles.bodyGrid}>
            <div className={styles.challengeCol}>
              <div className={styles.badgeRow}>
                <ParentShieldSvg className={styles.shieldIcon} />
                <div>
                  <h1 id="s09-heading" className={styles.title}>
                    Mở Cài đặt
                  </h1>
                  <p className={styles.subtitle}>Giải phép tính người lớn để vào Cài đặt</p>
                </div>
              </div>

              <div className={styles.equationCard} aria-label="Câu hỏi xác nhận mở Cài đặt">
                <span className={styles.equationText}>
                  {challenge.a} × {challenge.b} = ?
                </span>
                <button type="button" className={styles.refreshBtn} onClick={handleNextChallenge}>
                  Đổi phép tính
                </button>
              </div>

              <form onSubmit={handleSubmit} className={styles.inputForm} noValidate>
                <label htmlFor={inputId} className={styles.inputLabel}>
                  Nhập đáp án
                </label>
                <div className={styles.inputActionRow}>
                  <input
                    id={inputId}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={3}
                    value={answerInput}
                    onChange={(e) => {
                      const cleaned = e.target.value.replace(/\D/g, '').slice(0, 3);
                      setAnswerInput(cleaned);
                      if (hasWrongAttempt) setHasWrongAttempt(false);
                    }}
                    placeholder="?"
                    aria-invalid={hasWrongAttempt || undefined}
                    className={`${styles.answerInput} ${hasWrongAttempt ? styles.answerInputError : ''}`}
                  />
                  <Button type="submit" variant="primary" className={styles.unlockBtn}>
                    Mở khoá
                  </Button>
                </div>
              </form>

              {hasWrongAttempt ? (
                <div className={styles.toastWrap} role="alert">
                  <FeedbackToast
                    variant="try-again"
                    message="Chưa đúng rồi, ba mẹ thử tính lại nhé!"
                  />
                </div>
              ) : (
                <p className={styles.helperText}>
                  Mẹo: Ba mẹ có thể bấm số trên màn hình hoặc gõ trực tiếp từ bàn phím.
                </p>
              )}
            </div>

            <div className={styles.keypadCol} role="group" aria-label="Bàn phím số">
              <div className={styles.keypadGrid}>
                {keypadDigits.map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    className={styles.keyBtn}
                    onClick={() => handleAppendDigit(digit)}
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  className={`${styles.keyBtn} ${styles.keyAction}`}
                  onClick={handleClear}
                  aria-label="Xoá hết"
                >
                  Xoá
                </button>
                <button
                  type="button"
                  className={styles.keyBtn}
                  onClick={() => handleAppendDigit('0')}
                >
                  0
                </button>
                <button
                  type="button"
                  className={`${styles.keyBtn} ${styles.keyAction}`}
                  onClick={handleBackspace}
                  aria-label="Xoá một chữ số"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path
                      d="M21 5H9L3 12L9 19H21V5Z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 9L17 15M17 9L12 15"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
