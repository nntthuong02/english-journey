import { useEffect, useId, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { assetUrl } from '../../app/assets';
import { PROFILE_AVATARS, useProfileStore } from '../../app/profileStore';
import { player } from '../../audio';
import {
  getLoginGateDecision,
  isGuestModeSelected,
  setGuestModeSelected,
  useCloudSyncStore,
} from '../../cloud';
import { AudioButton, Button, Mascot, ProfileCard, type AudioButtonState } from '../../components';
import { AuthGatePanel } from './AuthGatePanel';
import styles from './ProfileSelectScreen.module.css';

type ScreenMode = 'list' | 'create';

export function ProfileSelectScreen() {
  const navigate = useNavigate();
  const inputId = useId();
  const profiles = useProfileStore((s) => s.profiles);
  const activeProfileId = useProfileStore((s) => s.activeProfileId);
  const hydrated = useProfileStore((s) => s.hydrated);
  const hydrate = useProfileStore((s) => s.hydrate);
  const selectProfile = useProfileStore((s) => s.selectProfile);
  const createProfile = useProfileStore((s) => s.createProfile);

  const cloudConfigured = useCloudSyncStore((s) => s.configured);
  const cloudInitialized = useCloudSyncStore((s) => s.initialized);
  const cloudUser = useCloudSyncStore((s) => s.user);
  const cloudStatus = useCloudSyncStore((s) => s.status);
  const cloudLastSyncedAt = useCloudSyncStore((s) => s.lastSyncedAt);
  const pendingSwitch = useCloudSyncStore((s) => s.pendingSwitch);

  const [guestSelected, setGuestSelected] = useState<boolean>(() => isGuestModeSelected());
  const [offline, setOffline] = useState<boolean>(
    () => typeof navigator !== 'undefined' && navigator.onLine === false,
  );
  const [mode, setMode] = useState<ScreenMode>('list');
  const [selectedId, setSelectedId] = useState<string | null>(activeProfileId);
  const [nameInput, setNameInput] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<string>(PROFILE_AVATARS[0].src);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [audioState, setAudioState] = useState<AudioButtonState>('idle');

  useEffect(() => {
    void hydrate();
  }, [hydrate, cloudUser, cloudLastSyncedAt, cloudStatus]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncOnlineState = () => {
      setOffline(typeof navigator !== 'undefined' && navigator.onLine === false);
    };
    window.addEventListener('online', syncOnlineState);
    window.addEventListener('offline', syncOnlineState);
    return () => {
      window.removeEventListener('online', syncOnlineState);
      window.removeEventListener('offline', syncOnlineState);
    };
  }, []);

  useEffect(() => {
    if (profiles.length === 0) {
      setSelectedId(null);
      return;
    }
    setSelectedId((prev) => {
      if (prev && profiles.some((p) => p.id === prev)) {
        return prev;
      }
      if (activeProfileId && profiles.some((p) => p.id === activeProfileId)) {
        return activeProfileId;
      }
      return profiles[0].id;
    });
  }, [profiles, activeProfileId]);

  useEffect(() => {
    return () => {
      player.stop();
    };
  }, []);

  const gateDecision = getLoginGateDecision({
    configured: cloudConfigured,
    initialized: cloudInitialized,
    user: pendingSwitch ? null : cloudUser,
    guestSelected,
    offline,
  });

  const isEmpty = hydrated && profiles.length === 0 && mode !== 'create';
  const isCreate = mode === 'create';

  const handleEnterGuest = () => {
    setGuestModeSelected(true);
    setGuestSelected(true);
  };

  const handleAudioGuide = () => {
    if (audioState === 'playing') {
      player.stop();
      setAudioState('idle');
      return;
    }

    const text = isCreate
      ? 'Chọn một hình đại diện dễ thương và nhập tên của bé rồi bấm Tạo hồ sơ nhé.'
      : isEmpty
        ? 'Chưa có hồ sơ bé. Hãy bấm Tạo hồ sơ để bắt đầu hành trình nhé.'
        : 'Chọn hồ sơ của bé rồi bấm Bắt đầu để vào bản đồ đảo.';

    setAudioState('playing');
    void player
      .play('s00_guide', {
        kind: 'vi',
        lang: 'vi-VN',
        text,
        onEnd: () => setAudioState('idle'),
        onError: () => setAudioState('idle'),
      })
      .then((res) => {
        if (!res.ok) {
          setAudioState('idle');
        }
      });
  };

  const handleContinue = async () => {
    if (!selectedId) return;
    void player.unlock();
    await selectProfile(selectedId);
    navigate('/map');
  };

  const handleCreateSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (profiles.length >= 3) {
      setErrorMsg('Mỗi máy chỉ lưu tối đa 3 hồ sơ bé. Ba mẹ có thể quản lý ở mục Cài đặt.');
      return;
    }
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setErrorMsg('Hãy nhập tên cho bé trước khi tạo hồ sơ nhé!');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      void player.unlock();
      await createProfile({ name: trimmed, avatar: selectedAvatar });
      setNameInput('');
      setMode('list');
      navigate('/map');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <section className={styles.card} aria-labelledby="s00-heading">
          {gateDecision.view === 'loading' ? (
            <div className={styles.loadingState} role="status" aria-live="polite">
              <p id="s00-heading" className={styles.title} lang="en">
                Kiddo English
              </p>
              <p className={styles.subtitle}>Đang kiểm tra trạng thái đăng nhập...</p>
            </div>
          ) : gateDecision.view === 'login' ? (
            <AuthGatePanel offline={offline} onEnterGuest={handleEnterGuest} />
          ) : (
            <>
              <div className={styles.audioCorner}>
                <AudioButton
                  mode="normal"
                  state={audioState}
                  onClick={handleAudioGuide}
                  ariaLabel="Nghe hướng dẫn"
                />
              </div>

              {!hydrated ? (
                <div className={styles.loadingState} role="status" aria-live="polite">
                  <p className={styles.title} lang="en">
                    Who is exploring today?
                  </p>
                  <p className={styles.subtitle}>Đang tải hồ sơ của bé...</p>
                </div>
              ) : isCreate ? (
            <form
              className={styles.createFlow}
              onSubmit={(e) => void handleCreateSubmit(e)}
              noValidate
            >
              <header className={styles.header}>
                <h1 id="s00-heading" className={styles.title} lang="en">
                  Make your explorer
                </h1>
                <p className={styles.subtitle}>Chọn hình và đặt tên cho bé</p>
              </header>

              <div className={styles.avatarRow} role="group" aria-label="Chọn hình đại diện">
                {PROFILE_AVATARS.map((avatar) => {
                  const isSelected = selectedAvatar === avatar.src;
                  return (
                    <button
                      key={avatar.id}
                      type="button"
                      className={`${styles.avatarChoice} ${isSelected ? styles.avatarChoiceSelected : ''}`}
                      onClick={() => setSelectedAvatar(avatar.src)}
                      aria-pressed={isSelected}
                      aria-label={avatar.label}
                    >
                      <img
                        src={assetUrl(avatar.src)}
                        alt=""
                        className={styles.avatarImg}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              <div className={styles.formRow}>
                <div className={styles.inputGroup}>
                  <label htmlFor={inputId} className={styles.inputLabel}>
                    Tên của bé
                  </label>
                  <input
                    id={inputId}
                    type="text"
                    className={styles.nameInput}
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="Ví dụ: Bin, Na..."
                    maxLength={24}
                    autoFocus
                  />
                </div>

                <div className={styles.createActions}>
                  <Button type="submit" variant="primary" disabled={submitting}>
                    {submitting ? 'Đang tạo...' : 'Tạo hồ sơ'}
                  </Button>
                  {profiles.length > 0 ? (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setMode('list');
                        setErrorMsg(null);
                      }}
                    >
                      Quay lại
                    </Button>
                  ) : null}
                </div>
              </div>

              {errorMsg ? (
                <p className={styles.errorText} role="alert">
                  {errorMsg}
                </p>
              ) : null}
            </form>
          ) : isEmpty ? (
            <div className={styles.emptyLayout}>
              <div className={styles.emptyMascot}>
                <Mascot pose="hello" size="lg" />
              </div>
              <div className={styles.emptyContent}>
                <h1 id="s00-heading" className={styles.title} lang="en">
                  Choose your explorer!
                </h1>
                <p className={styles.subtitle}>Chưa có hồ sơ bé. Hãy tạo một hồ sơ nhé!</p>
                <div className={styles.emptyActions}>
                  <Button
                    variant="primary"
                    onClick={() => {
                      setMode('create');
                      setErrorMsg(null);
                    }}
                  >
                    Tạo hồ sơ
                  </Button>
                </div>
                <p className={styles.helperNote}>Mỗi bé có hành trình riêng.</p>
              </div>
            </div>
          ) : (
            <div className={styles.selectFlow}>
              <header className={styles.header}>
                <h1 id="s00-heading" className={styles.title} lang="en">
                  Who is exploring today?
                </h1>
                <p className={styles.subtitle}>Chọn hồ sơ để tiếp tục</p>
              </header>

              <div className={styles.profileGrid}>
                {profiles.map((profile) => (
                  <ProfileCard
                    key={profile.id}
                    name={profile.name}
                    avatarSrc={profile.avatar}
                    selected={selectedId === profile.id}
                    onClick={() => setSelectedId(profile.id)}
                  />
                ))}
                {profiles.length < 3 ? (
                  <ProfileCard
                    variant="add"
                    name="Thêm hồ sơ"
                    onClick={() => {
                      setMode('create');
                      setErrorMsg(null);
                    }}
                  />
                ) : null}
              </div>

              <div className={styles.continueWrap}>
                <Button
                  variant="primary"
                  disabled={!selectedId}
                  onClick={() => void handleContinue()}
                >
                  Bắt đầu
                </Button>
              </div>
            </div>
          )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
