import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { assetUrl } from '../../app/assets';
import { clearIoeAttempts } from '../../app/ioeState';
import { clearPetProgress } from '../../app/petState';
import { useProfileStore } from '../../app/profileStore';
import { clearStudyTimers } from '../../app/studyTimer';
import {
  clearCloudAndOrLocal,
  isGuestModeSelected,
  resolveAccountSwitch,
  signInParentGoogle,
  signOutParentGoogle,
  syncNow,
  useCloudSyncStore,
} from '../../cloud';
import { Button, FeedbackToast } from '../../components';
import {
  clearAllDatabaseData,
  db,
  exportProgressJson,
  importProgressJson,
  profilesRepo,
} from '../../db';
import type { VoiceRateSetting } from '../../db/types';
import { ParentHeader } from '../shared/ParentHeader';
import styles from './ParentSettingsScreen.module.css';

const LIMIT_OPTIONS = [10, 15, 20, 30] as const;

function formatLastSynced(iso: string | null): string {
  if (!iso) return 'Chưa đồng bộ lần nào';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Chưa rõ';
  return date.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function ParentSettingsScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const stateParam = (searchParams.get('state') ?? '').toLowerCase();

  const profiles = useProfileStore((s) => s.profiles);
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);
  const selectProfile = useProfileStore((s) => s.selectProfile);
  const clearActiveProfile = useProfileStore((s) => s.clearActiveProfile);

  const cloudConfigured = useCloudSyncStore((s) => s.configured);
  const cloudUser = useCloudSyncStore((s) => s.user);
  const cloudStatus = useCloudSyncStore((s) => s.status);
  const cloudLastSyncedAt = useCloudSyncStore((s) => s.lastSyncedAt);
  const cloudError = useCloudSyncStore((s) => s.error);
  const pendingSwitch = useCloudSyncStore((s) => s.pendingSwitch);
  const isGuestMode = cloudConfigured && !cloudUser && isGuestModeSelected();

  const [dailyLimitMin, setDailyLimitMin] = useState<number>(20);
  const [voiceRate, setVoiceRate] = useState<'normal' | 'slow'>('normal');
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [statusToast, setStatusToast] = useState<{
    variant: 'correct' | 'try-again' | 'hint';
    message: string;
  } | null>(() =>
    stateParam === 'saved'
      ? { variant: 'correct', message: 'Đã lưu cài đặt học tập cho bé!' }
      : null,
  );
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(() => stateParam === 'confirm-delete');
  const [deleteCloudToo, setDeleteCloudToo] = useState(false);
  const [busy, setBusy] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (activeProfile) {
      setDailyLimitMin(activeProfile.settings.dailyLimitMin);
      setVoiceRate(activeProfile.settings.voiceRate === 'slow' ? 'slow' : 'normal');
    }
  }, [activeProfile]);

  useEffect(() => {
    if (stateParam === 'confirm-delete') {
      setShowDeleteConfirm(true);
    } else if (stateParam === 'saved') {
      setStatusToast({ variant: 'correct', message: 'Đã lưu cài đặt học tập cho bé!' });
    }
  }, [stateParam]);

  const handleSaveSettings = async (
    nextLimit: number = dailyLimitMin,
    nextVoice: VoiceRateSetting = voiceRate,
  ) => {
    setDailyLimitMin(nextLimit);
    setVoiceRate(nextVoice === 'slow' ? 'slow' : 'normal');

    if (!activeProfile) {
      setStatusToast({
        variant: 'hint',
        message: 'Đã cập nhật tuỳ chọn xem trước. Hãy tạo hồ sơ bé để lưu lâu dài.',
      });
      return;
    }

    await profilesRepo.updateSettings(activeProfile.id, {
      dailyLimitMin: nextLimit,
      voiceRate: nextVoice,
    });
    await hydrate();
    setStatusToast({ variant: 'correct', message: 'Đã lưu cài đặt thời gian và giọng đọc!' });
  };

  const handleStartRename = (id: string, currentName: string) => {
    setEditingProfileId(id);
    setEditingName(currentName);
  };

  const handleSaveRename = async (id: string) => {
    const trimmed = editingName.trim();
    if (!trimmed) {
      setStatusToast({ variant: 'try-again', message: 'Tên bé không được để trống.' });
      return;
    }
    await profilesRepo.update(id, { name: trimmed });
    await hydrate();
    setEditingProfileId(null);
    setStatusToast({ variant: 'correct', message: `Đã đổi tên hồ sơ thành "${trimmed}".` });
  };

  const handleDeleteSingleProfile = async (id: string, name: string) => {
    await profilesRepo.remove(id);
    clearStudyTimers(id);
    clearPetProgress(id);
    clearIoeAttempts(id);
    if (activeProfile?.id === id) {
      clearActiveProfile();
    }
    await hydrate();
    setStatusToast({ variant: 'hint', message: `Đã xoá hồ sơ "${name}".` });
  };

  const handleExportBackup = async () => {
    setBusy(true);
    try {
      const json = await exportProgressJson(db, { includeRecordings: true });
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      const today = new Date().toISOString().slice(0, 10);
      anchor.href = url;
      anchor.download = `kiddo-english-backup-${today}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setStatusToast({ variant: 'correct', message: 'Đã tải xuống file sao lưu tiến độ JSON!' });
    } catch {
      setStatusToast({ variant: 'try-again', message: 'Không thể xuất file sao lưu lúc này.' });
    } finally {
      setBusy(false);
    }
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setBusy(true);
    try {
      const text = await file.text();
      const result = await importProgressJson(db, text, { mode: 'replace' });
      await hydrate();
      setStatusToast({
        variant: 'correct',
        message: `Đã khôi phục ${result.counts.profiles} hồ sơ và ${result.counts.wordProgress} tiến độ từ!`,
      });
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'File không đúng định dạng.';
      setStatusToast({ variant: 'try-again', message: `Lỗi nhập dữ liệu: ${detail}` });
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmClearAll = async () => {
    setBusy(true);
    try {
      await clearCloudAndOrLocal({ includeCloud: Boolean(cloudUser && deleteCloudToo) });
      await clearAllDatabaseData(db);
      clearStudyTimers();
      clearPetProgress();
      clearIoeAttempts();
      clearActiveProfile();
      await hydrate();
      setShowDeleteConfirm(false);
      setDeleteCloudToo(false);
      setStatusToast({
        variant: 'hint',
        message:
          cloudUser && deleteCloudToo
            ? 'Đã xoá toàn bộ dữ liệu trên máy và bản sao lưu trên đám mây.'
            : 'Đã xoá toàn bộ dữ liệu học tập trên thiết bị này.',
      });
    } catch {
      setStatusToast({
        variant: 'try-again',
        message: 'Không thể xoá dữ liệu đám mây lúc này. Vui lòng kiểm tra kết nối mạng.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const ok = await signInParentGoogle();
    if (ok) {
      setStatusToast({ variant: 'correct', message: 'Đã đăng nhập Google và đồng bộ tiến độ!' });
    }
  };

  const handleSyncNow = async () => {
    const ok = await syncNow();
    if (ok) {
      setStatusToast({ variant: 'correct', message: 'Đã đồng bộ dữ liệu lên đám mây!' });
    }
  };

  const handleSignOut = async () => {
    await signOutParentGoogle();
    setStatusToast({
      variant: 'hint',
      message: 'Đã đăng xuất Google. Dữ liệu trên máy vẫn được giữ nguyên.',
    });
  };

  const handleResolveSwitch = async (choice: 'merge' | 'replace-local' | 'cancel') => {
    const ok = await resolveAccountSwitch(choice);
    if (choice === 'cancel') {
      setStatusToast({ variant: 'hint', message: 'Đã huỷ chuyển tài khoản đồng bộ.' });
    } else if (ok) {
      setStatusToast({
        variant: 'correct',
        message:
          choice === 'merge'
            ? 'Đã gộp dữ liệu và đồng bộ với tài khoản Google mới!'
            : 'Đã tải dữ liệu của tài khoản Google mới về thiết bị!',
      });
    }
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <ParentHeader
          activeTab="settings"
          childName={activeProfile?.name ?? null}
          avatarSrc={assetUrl(activeProfile?.avatar ?? '/img/ui/avatar_kid.png')}
        />

        {statusToast ? (
          <div className={styles.toastWrap} role="status" aria-live="polite">
            <FeedbackToast variant={statusToast.variant} message={statusToast.message} />
          </div>
        ) : null}

        <div className={styles.grid}>
          {/* 1. Cloud Sync (Firebase Google) — top card, immediately visible */}
          <section
            className={`${styles.card} ${styles.cloudCard}`}
            aria-labelledby="s11-cloud-heading"
          >
            <div className={styles.cloudHeaderRow}>
              <div className={styles.cloudInfoCol}>
                <h2 id="s11-cloud-heading" className={styles.cardTitle}>
                  Đồng bộ đám mây
                </h2>

                {!cloudConfigured ? (
                  <p className={styles.mutedText}>
                    Chưa bật đồng bộ đám mây (chưa cấu hình Firebase). Tiến độ vẫn được lưu trực
                    tiếp trên thiết bị này.
                  </p>
                ) : !cloudUser ? (
                  isGuestMode ? (
                    <p className={styles.guestSyncNotice} role="note">
                      <strong>Đang dùng chế độ khách:</strong> tiến trình chỉ lưu trên máy này và
                      sẽ mất nếu xoá trình duyệt hoặc đổi máy. Hãy đăng nhập Google để lưu và đồng
                      bộ tiến trình của bé.
                    </p>
                  ) : (
                    <p className={styles.mutedText}>
                      Đăng nhập Google để đồng bộ tiến độ giữa nhiều máy (không bắt buộc, không
                      tải ghi âm).
                    </p>
                  )
                ) : (
                  <div className={styles.cloudBody}>
                    <div className={styles.cloudAccountBox}>
                      <div className={styles.cloudAccountMeta}>
                        <span className={styles.cloudAccountName}>
                          {cloudUser.displayName || 'Tài khoản phụ huynh'}
                        </span>
                        <span className={styles.cloudAccountEmail}>
                          {cloudUser.email ?? cloudUser.uid}
                        </span>
                      </div>
                      <span className={styles.cloudStatusPill}>
                        {cloudStatus === 'syncing'
                          ? 'Đang đồng bộ...'
                          : cloudStatus === 'offline'
                            ? 'Ngoại tuyến'
                            : cloudStatus === 'error'
                              ? 'Chưa đồng bộ'
                              : 'Đã kết nối'}
                      </span>
                    </div>
                    <p className={styles.cloudSyncTime}>
                      Lần đồng bộ cuối: {formatLastSynced(cloudLastSyncedAt)}
                    </p>
                  </div>
                )}
              </div>

              {cloudConfigured && !cloudUser ? (
                <div className={styles.cloudActionCol}>
                  <button
                    type="button"
                    className={styles.googleBtn}
                    disabled={cloudStatus === 'syncing' || busy}
                    onClick={() => void handleGoogleSignIn()}
                  >
                    <svg className={styles.googleIcon} viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1C3.3 21.4 7.4 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.3 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l4-3.1Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.4 0 3.3 2.6 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z"
                      />
                    </svg>
                    <span>
                      {cloudStatus === 'syncing' ? 'Đang đăng nhập...' : 'Đăng nhập bằng Google'}
                    </span>
                  </button>
                </div>
              ) : null}

              {cloudConfigured && cloudUser ? (
                <div className={styles.cloudActionCol}>
                  <div className={styles.actionRow}>
                    <Button
                      variant="primary"
                      size="compact"
                      disabled={cloudStatus === 'syncing' || busy}
                      onClick={() => void handleSyncNow()}
                    >
                      {cloudStatus === 'syncing' ? 'Đang đồng bộ...' : 'Đồng bộ ngay'}
                    </Button>
                    <button
                      type="button"
                      className={styles.textBtn}
                      disabled={cloudStatus === 'syncing' || busy}
                      onClick={() => void handleSignOut()}
                    >
                      Đăng xuất
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            {cloudError ? (
              <p className={styles.cloudErrorBox} role="alert">
                {cloudError}
              </p>
            ) : null}
          </section>

          {/* 2. Time limit & Voice speed */}
          <section className={styles.card} aria-labelledby="s11-study-heading">
            <h2 id="s11-study-heading" className={styles.cardTitle}>
              Thời gian học &amp; Giọng đọc
            </h2>

            <div className={styles.settingBlock}>
              <div className={styles.settingHeader}>
                <span className={styles.settingLabel}>Giới hạn mỗi ngày (nhắc nghỉ)</span>
                <button
                  type="button"
                  className={styles.previewLinkBtn}
                  onClick={() => navigate('/parent/settings?overlay=s12')}
                >
                  Xem thử màn nhắc nghỉ
                </button>
              </div>
              <div className={styles.optionRow} role="group" aria-label="Chọn giới hạn thời gian">
                {LIMIT_OPTIONS.map((minutes) => {
                  const selected = dailyLimitMin === minutes;
                  return (
                    <button
                      key={minutes}
                      type="button"
                      className={`${styles.pillBtn} ${selected ? styles.pillBtnActive : ''}`}
                      aria-pressed={selected}
                      onClick={() => void handleSaveSettings(minutes, voiceRate)}
                    >
                      {minutes} phút
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={styles.settingBlock}>
              <span className={styles.settingLabel}>Tốc độ giọng đọc tiếng Anh</span>
              <div className={styles.optionRow} role="group" aria-label="Chọn tốc độ giọng đọc">
                <button
                  type="button"
                  className={`${styles.pillBtn} ${voiceRate === 'normal' ? styles.pillBtnActive : ''}`}
                  aria-pressed={voiceRate === 'normal'}
                  onClick={() => void handleSaveSettings(dailyLimitMin, 'normal')}
                >
                  Bình thường (0.85x)
                </button>
                <button
                  type="button"
                  className={`${styles.pillBtn} ${voiceRate === 'slow' ? styles.pillBtnActive : ''}`}
                  aria-pressed={voiceRate === 'slow'}
                  onClick={() => void handleSaveSettings(dailyLimitMin, 'slow')}
                >
                  Chậm rãi (0.6x)
                </button>
              </div>
            </div>
          </section>

          {/* 3. Child profiles */}
          <section className={styles.card} aria-labelledby="s11-profiles-heading">
            <div className={styles.cardTitleRow}>
              <h2 id="s11-profiles-heading" className={styles.cardTitle}>
                Hồ sơ bé ({profiles.length}/3)
              </h2>
              {profiles.length < 3 ? (
                <Button variant="secondary" size="compact" onClick={() => navigate('/')}>
                  Thêm / đổi hồ sơ
                </Button>
              ) : null}
            </div>

            {profiles.length === 0 ? (
              <div className={styles.emptyProfileNote}>
                <p className={styles.mutedText}>
                  Chưa có hồ sơ nào được lưu trên thiết bị. Ba mẹ có thể tạo tối đa 3 hồ sơ cho các
                  bé.
                </p>
                <Button variant="primary" size="compact" onClick={() => navigate('/')}>
                  Tạo hồ sơ bé
                </Button>
              </div>
            ) : (
              <ul className={styles.profileList}>
                {profiles.map((profile) => {
                  const isCurrent = activeProfile?.id === profile.id;
                  const isEditing = editingProfileId === profile.id;
                  return (
                    <li key={profile.id} className={styles.profileRow}>
                      <div className={styles.profileLeft}>
                        <img
                          src={assetUrl(profile.avatar)}
                          alt={profile.name}
                          className={styles.profileAvatar}
                        />
                        {isEditing ? (
                          <div className={styles.renameRow}>
                            <input
                              type="text"
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              maxLength={24}
                              aria-label="Tên hồ sơ mới"
                              className={styles.renameInput}
                            />
                            <Button
                              variant="primary"
                              size="compact"
                              onClick={() => void handleSaveRename(profile.id)}
                            >
                              Lưu
                            </Button>
                          </div>
                        ) : (
                          <div className={styles.profileMeta}>
                            <span className={styles.profileName}>{profile.name}</span>
                            <span className={styles.profileBadge}>
                              {isCurrent
                                ? 'Đang học'
                                : `Giới hạn ${profile.settings.dailyLimitMin} phút`}
                            </span>
                          </div>
                        )}
                      </div>

                      {!isEditing ? (
                        <div className={styles.profileActions}>
                          {!isCurrent ? (
                            <Button
                              variant="secondary"
                              size="compact"
                              onClick={() => void selectProfile(profile.id)}
                            >
                              Chọn
                            </Button>
                          ) : null}
                          <button
                            type="button"
                            className={styles.textBtn}
                            onClick={() => handleStartRename(profile.id, profile.name)}
                          >
                            Đổi tên
                          </button>
                          <button
                            type="button"
                            className={styles.dangerLinkBtn}
                            onClick={() => void handleDeleteSingleProfile(profile.id, profile.name)}
                          >
                            Xoá
                          </button>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* 4. Backup & Restore */}
          <section className={styles.card} aria-labelledby="s11-backup-heading">
            <h2 id="s11-backup-heading" className={styles.cardTitle}>
              Sao lưu JSON
            </h2>
            <p className={styles.mutedText}>
              Xuất hoặc khôi phục tiến độ, sticker và ghi âm trên thiết bị bằng file JSON.
            </p>
            <div className={styles.actionRow}>
              <Button
                variant="primary"
                size="compact"
                disabled={busy}
                onClick={() => void handleExportBackup()}
              >
                Xuất JSON tiến độ
              </Button>
              <Button
                variant="secondary"
                size="compact"
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
              >
                Nhập JSON khôi phục
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className={styles.hiddenFileInput}
                aria-label="Chọn file JSON sao lưu tiến độ"
                onChange={(e) => void handleImportFile(e)}
              />
            </div>
          </section>

          {/* 5. Danger Zone */}
          <section
            className={`${styles.card} ${styles.dangerCard}`}
            aria-labelledby="s11-danger-heading"
          >
            <h2 id="s11-danger-heading" className={styles.cardTitle}>
              Xoá dữ liệu trên máy
            </h2>
            <p className={styles.mutedText}>
              Xoá toàn bộ hồ sơ bé, từ đã học, sticker và bản ghi âm trong trình duyệt này.
            </p>
            <div>
              <button
                type="button"
                className={styles.dangerOutlineBtn}
                disabled={busy}
                onClick={() => setShowDeleteConfirm(true)}
              >
                Xoá toàn bộ dữ liệu
              </button>
            </div>
          </section>
        </div>
      </div>

      {pendingSwitch ? (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="s11-switch-title"
        >
          <div className={styles.confirmModal}>
            <h2 id="s11-switch-title" className={styles.confirmTitle}>
              Đổi tài khoản đồng bộ?
            </h2>
            <p className={styles.confirmDesc}>
              Thiết bị đang có dữ liệu học tập từ{' '}
              <strong>{pendingSwitch.previousEmail ?? 'tài khoản trước'}</strong>. Ba mẹ muốn xử
              lý thế nào khi chuyển sang{' '}
              <strong>{pendingSwitch.nextUser.email ?? 'tài khoản mới'}</strong>?
            </p>
            <div className={styles.switchActions}>
              <Button
                variant="primary"
                size="compact"
                disabled={busy}
                onClick={() => void handleResolveSwitch('merge')}
              >
                Gộp dữ liệu vào tài khoản mới
              </Button>
              <Button
                variant="secondary"
                size="compact"
                disabled={busy}
                onClick={() => void handleResolveSwitch('replace-local')}
              >
                Chỉ dùng dữ liệu của tài khoản mới
              </Button>
              <button
                type="button"
                className={styles.textBtn}
                disabled={busy}
                onClick={() => void handleResolveSwitch('cancel')}
              >
                Huỷ đăng nhập
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {showDeleteConfirm ? (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="s11-delete-title"
        >
          <div className={styles.confirmModal}>
            <h2 id="s11-delete-title" className={styles.confirmTitle}>
              Xác nhận xoá toàn bộ dữ liệu?
            </h2>
            <p className={styles.confirmDesc}>
              Mọi hồ sơ bé, số sao, tiến độ ôn tập SRS, sticker và bản ghi âm trên máy này sẽ bị xoá
              vĩnh viễn và không thể hoàn tác.
            </p>
            {cloudUser ? (
              <label className={styles.cloudDeleteCheck}>
                <input
                  type="checkbox"
                  checked={deleteCloudToo}
                  onChange={(e) => setDeleteCloudToo(e.target.checked)}
                />
                <span>
                  Xoá cả bản sao lưu trên đám mây ({cloudUser.email ?? 'tài khoản Google'})
                </span>
              </label>
            ) : null}
            <div className={styles.confirmActions}>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteCloudToo(false);
                }}
              >
                Huỷ, giữ lại dữ liệu
              </Button>
              <button
                type="button"
                className={styles.dangerSolidBtn}
                disabled={busy}
                onClick={() => void handleConfirmClearAll()}
              >
                Xác nhận xoá vĩnh viễn
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
