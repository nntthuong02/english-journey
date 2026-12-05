import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { clearIoeAttempts } from '../../app/ioeState';
import { clearPetProgress } from '../../app/petState';
import { useProfileStore } from '../../app/profileStore';
import { clearStudyTimers } from '../../app/studyTimer';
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

export function ParentSettingsScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const stateParam = (searchParams.get('state') ?? '').toLowerCase();

  const profiles = useProfileStore((s) => s.profiles);
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);
  const selectProfile = useProfileStore((s) => s.selectProfile);
  const clearActiveProfile = useProfileStore((s) => s.clearActiveProfile);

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
      await clearAllDatabaseData(db);
      clearStudyTimers();
      clearPetProgress();
      clearIoeAttempts();
      clearActiveProfile();
      await hydrate();
      setShowDeleteConfirm(false);
      setStatusToast({
        variant: 'hint',
        message: 'Đã xoá toàn bộ dữ liệu học tập trên thiết bị này.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <ParentHeader
          activeTab="settings"
          childName={activeProfile?.name ?? null}
          avatarSrc={activeProfile?.avatar ?? '/img/ui/avatar_kid.png'}
        />

        {statusToast ? (
          <div className={styles.toastWrap} role="status" aria-live="polite">
            <FeedbackToast variant={statusToast.variant} message={statusToast.message} />
          </div>
        ) : null}

        <div className={styles.grid}>
          {/* 1. Time limit & Voice speed */}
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

          {/* 2. Child profiles */}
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
                          src={profile.avatar}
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

          {/* 3. Backup & Restore */}
          <section className={styles.card} aria-labelledby="s11-backup-heading">
            <h2 id="s11-backup-heading" className={styles.cardTitle}>
              Sao lưu &amp; Khôi phục tiến độ
            </h2>
            <p className={styles.mutedText}>
              Toàn bộ tiến độ, sticker và bản ghi âm được lưu trên thiết bị này. Ba mẹ có thể xuất
              ra file JSON để lưu dự phòng hoặc khôi phục lại.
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

          {/* 4. Danger Zone */}
          <section
            className={`${styles.card} ${styles.dangerCard}`}
            aria-labelledby="s11-danger-heading"
          >
            <h2 id="s11-danger-heading" className={styles.cardTitle}>
              Xoá dữ liệu trên máy
            </h2>
            <p className={styles.mutedText}>
              Thao tác này sẽ xoá toàn bộ hồ sơ bé, từ đã học, sticker và bản ghi âm trong trình
              duyệt. Nên xuất file JSON trước khi xoá.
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
            <div className={styles.confirmActions}>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => setShowDeleteConfirm(false)}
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
